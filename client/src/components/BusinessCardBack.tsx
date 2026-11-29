import { BusinessCardChrome } from './BusinessCardFront';

const SERVICES_LIST = [
  'Product Development',
  'Web & App Development',
  'AI Solutions & Automations',
  'Testing & QA',
  'AI Agent Customer Support',
  'Digital Marketing & SEO',
  'Social Media Handling',
] as const;

export interface BusinessCardBackProps {
  scale: number;
  animateLogo?: boolean;
}

export function BusinessCardBack({ scale, animateLogo = false }: BusinessCardBackProps) {
  return (
    <div
      className="algonimation-card-stage"
      style={{ transform: scale === 1 ? undefined : `scale(${scale})` }}
    >
      <BusinessCardChrome animateLogo={animateLogo} />

      <h4 className="algonimation-card-services-title">Our Services</h4>
      <ul className="algonimation-card-services-list">
        {SERVICES_LIST.map(service => (
          <li key={service} className="algonimation-card-services-item">
            <span className="algonimation-card-services-bullet" aria-hidden="true" />
            <span>{service}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
