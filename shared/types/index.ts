
export interface TwitterCard {
  card?: string;
  player?: string;
}

export interface Preview {
  url: string;
  title: string;
  description?: string | null;
  image?: string | null;
  twitterCard?: TwitterCard | null;
}
