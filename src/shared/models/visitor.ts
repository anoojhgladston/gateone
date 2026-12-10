/**
 * Re-exports of the canonical Visitor-related types from the (protected) iPad
 * data layer. Mobile code imports from here rather than reaching into
 * src/lib directly, so the reuse boundary is explicit and one-way.
 */
export type {
  Visitor,
  GroupMember,
  Vehicle,
  EntryData,
  IdType,
  VisitorStatus,
  VehicleMode,
  EntryFlow,
  ScanState,
} from "@/lib/types";
