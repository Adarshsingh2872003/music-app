export type RootStackParamList = {
  Home: undefined;
  Player: undefined;
  Queue: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
