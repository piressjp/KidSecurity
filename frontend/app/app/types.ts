export type AccountType = "responsavel" | "filho";

export type RootStackParamList = {
  SelectAccount: undefined;
  Login: { accountType: AccountType };
  AccessAccount: undefined;
  HomeResponsavel: undefined;
  HomeFilho: undefined;
  LoginResponsavel: undefined;
  LoginFilho: undefined;
};
