export interface ITopicLinksProps {
  topics: string[];
  activeTopic: string | undefined;
  onNavigate: () => void;
}
