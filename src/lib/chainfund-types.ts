export interface Campaign {
  id: string;
  title: string;
  category: string;
  shortDescription: string;
  story: string;
  creator: {
    name: string;
    address: string;
  };
  coverImage: string;
  goalEth: number;
  raisedEth: number;
  daysRemaining: number;
  backers: number;
}
