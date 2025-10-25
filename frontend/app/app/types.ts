export type AccountType = "responsavel" | "filho";

export type RootStackParamList = {
  SelectAccount: undefined;
  Login: { accountType: AccountType };
  Home: { accountType: AccountType } | undefined;
  LoginResponsavel: undefined;
  LoginFilho: undefined;
};
