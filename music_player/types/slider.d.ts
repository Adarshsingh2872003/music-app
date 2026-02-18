declare module '@react-native-community/slider' {
  import { Component } from 'react';
  import { ViewStyle, StyleProp } from 'react-native';

  export interface SliderProps {
    style?: StyleProp<ViewStyle>;
    disabled?: boolean;
    maximumValue?: number;
    minimumTrackTintColor?: string;
    minimumValue?: number;
    onSlidingComplete?: (value: number) => void;
    onValueChange?: (value: number) => void;
    step?: number;
    maximumTrackTintColor?: string;
    value?: number;
    thumbTintColor?: string;
    thumbImage?: any;
    trackImage?: any;
    vertical?: boolean;
  }

  export default class Slider extends Component<SliderProps> {}
}
