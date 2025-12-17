export interface MeetingData {
  id: number;
  disabled: number;
  price: number;
  price_with_discount: number;
  discount: number | null;

  in_person_price: number;
  group_meeting: number;
  online_group_amount: number;

  has_meeting_times: boolean;
  meeting_times_count: number;
}