export type AccountType = "responsavel" | "filho";

export type RootStackParamList = {
  SelectAccount: undefined;
  Login: { accountType: AccountType };
  HomeResponsavel: undefined;
  HomeFilho: undefined;
  LoginResponsavel: undefined;
  LoginFilho: undefined;
};
