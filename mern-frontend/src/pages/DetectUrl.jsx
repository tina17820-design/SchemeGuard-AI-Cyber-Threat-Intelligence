import DetectionLayout from '../components/DetectionLayout';
import { Link as LinkIcon } from 'lucide-react';

const DetectUrl = (props) => (
  <DetectionLayout
    title="URL Scanner"
    subtitle="Analyze suspicious links for phishing or malware domains"
    icon={LinkIcon}
    type="url"
    placeholder="e.g. http://freemoney.scam.net/login"
    {...props}
  />
);
export default DetectUrl;
