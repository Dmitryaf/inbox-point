import type {
  OperationsStatus,
  DeliveryIncident,
  OperatorActionResolution,
} from '@frontend-common/entities/operations/model/types';
export interface OverviewProps {
  status: OperationsStatus;
  pendingDeliveryId: string;
  pendingOperatorActionId: string;
  pendingInboundEventId: string;
  onRetryDelivery: (incident: DeliveryIncident) => void;
  onResolveDelivery: (
    incident: DeliveryIncident,
    resolution: 'not_received' | 'received',
  ) => void;
  onResolveOperatorAction: (
    id: string,
    resolution: OperatorActionResolution,
  ) => void;
  onResolveInboundEvent: (
    id: string,
    source: string,
    resolution: 'retry' | 'skip',
  ) => void;
}
