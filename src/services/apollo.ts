import {
  ApolloClient,
  ApolloLink,
  CombinedGraphQLErrors,
  HttpLink,
  InMemoryCache,
  ServerError,
} from "@apollo/client";
import { ErrorLink } from "@apollo/client/link/error";
import type { Sessao } from "../hooks/useSessao";

export const chaveSessao = "polider.sessao";
export const eventoSessaoExpirada = "polider:sessao-expirada";

export function lerSessao(): Sessao | null {
  try {
    const sessao = JSON.parse(
      sessionStorage.getItem(chaveSessao) || "null",
    ) as Sessao | null;
    if (
      !sessao?.token ||
      !sessao.nome ||
      !["equipe", "plataforma"].includes(sessao.tipo)
    )
      return null;
    return sessao;
  } catch {
    return null;
  }
}

const autenticacao = new ApolloLink((operacao, proximo) => {
  const token = operacao.getContext().semSessao
    ? undefined
    : lerSessao()?.token;
  operacao.setContext(({ headers = {} }) => ({
    tokenSessao: token,
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  }));
  return proximo(operacao);
});
function semAutenticacao(error: unknown) {
  if (CombinedGraphQLErrors.is(error))
    return error.errors.some(
      (item) => item.extensions?.code === "UNAUTHENTICATED",
    );
  if (!ServerError.is(error)) return false;
  if (error.statusCode === 401) return true;
  try {
    const resposta = JSON.parse(error.bodyText) as {
      errors?: { extensions?: { code?: string } }[];
    };
    return (
      resposta.errors?.some(
        (item) => item.extensions?.code === "UNAUTHENTICATED",
      ) ?? false
    );
  } catch {
    return false;
  }
}

const sessaoExpirada = new ErrorLink(({ error, operation }) => {
  const token = operation.getContext().tokenSessao;
  if (token && token === lerSessao()?.token && semAutenticacao(error)) {
    sessionStorage.removeItem(chaveSessao);
    window.dispatchEvent(new Event(eventoSessaoExpirada));
  }
});

export const apollo = new ApolloClient({
  link: ApolloLink.from([
    autenticacao,
    sessaoExpirada,
    new HttpLink({
      uri: import.meta.env.VITE_GRAPHQL_URL || "http://127.0.0.1:4000/",
      // uri: "https://www.polider.com.br/graphql",
    }),
  ]),
  cache: new InMemoryCache(),
});
