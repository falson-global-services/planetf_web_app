"use client";

import { EducationService } from "@/components/services/EducationService";
import { ServiceDialog } from "@/components/services/ServiceDialog";

export default function Education() {
  return <ServiceDialog title="Education pins" need="bvn">{(user) => <EducationService user={user} />}</ServiceDialog>;
}
