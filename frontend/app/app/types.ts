export type AccountType = "responsavel" | "filho";

export type RootStackParamList = {
  SelectAccount: undefined;
  Login: { accountType: AccountType };
  AccessAccount: undefined;
  ChildLinkCodeScreen: { childId: number };
  HomeResponsavel: undefined;
  HomeFilho: undefined;
  LoginResponsavel: undefined;
  LoginFilho: undefined;
  RegisterScreen: { accountType: AccountType };
  RegisterChildScreen: undefined; 
  LinkAccount: undefined;
};
