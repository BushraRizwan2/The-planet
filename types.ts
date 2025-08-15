
export interface ColorInfo {
  hex: string;
  name: string;
}

export interface TypographyInfo {
  fontName: string;
  description: string;
}

export interface BrandGuidelines {
  colors: {
    primary: ColorInfo;
    secondary: ColorInfo;
    accent: ColorInfo;
    neutrals: ColorInfo[];
  };
  typography: {
    heading: TypographyInfo;
    body: TypographyInfo;
  };
  logoIdeas: string[];
  brandVoice: string[];
  slogans: string[];
}
