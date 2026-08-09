import DetectionLayout from '../components/DetectionLayout';
import { MessageSquare } from 'lucide-react';

const DetectMessage = (props) => (
  <DetectionLayout
    title="Message Analysis"
    subtitle="Scan SMS, emails, or chat messages for social engineering attempts"
    icon={MessageSquare}
    type="message"
    placeholder="Paste the suspicious message content here..."
    {...props}
  />
);
export default DetectMessage;
