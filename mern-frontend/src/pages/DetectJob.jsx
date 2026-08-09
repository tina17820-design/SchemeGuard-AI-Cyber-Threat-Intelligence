import DetectionLayout from '../components/DetectionLayout';
import { Briefcase } from 'lucide-react';

const DetectJob = (props) => (
  <DetectionLayout
    title="Job Fraud Scanner"
    subtitle="Identify fake employment offers and recruitment scams"
    icon={Briefcase}
    type="job"
    placeholder="Paste job description or offer details..."
    {...props}
  />
);
export default DetectJob;
