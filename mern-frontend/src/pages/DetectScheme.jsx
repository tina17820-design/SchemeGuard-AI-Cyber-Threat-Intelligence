import DetectionLayout from '../components/DetectionLayout';
import { FileText } from 'lucide-react';

const DetectScheme = (props) => (
  <DetectionLayout
    title="Gov Scheme Verifier"
    subtitle="Verify if a government scheme or welfare program is genuine"
    icon={FileText}
    type="scheme"
    placeholder="Enter scheme name or details..."
    {...props}
  />
);
export default DetectScheme;
