import type { RegistrationChecklist, RegistrationRequirementId } from './models';

export const REGISTRATION_REQUIREMENTS: ReadonlyArray<{
  id: RegistrationRequirementId;
  title: string;
  description: string;
}> = [
  {
    id: 'or-cr',
    title: 'OR / CR',
    description: 'Official Receipt and Certificate of Registration for this vehicle.',
  },
  {
    id: 'ctpl-insurance',
    title: 'CTPL insurance',
    description: 'Compulsory Third Party Liability insurance documentation.',
  },
  {
    id: 'pmvic-emission',
    title: 'PMVIC / emission test',
    description: 'Inspection or emissions test documents, as applicable.',
  },
];

export const EMPTY_REGISTRATION_CHECKLIST: RegistrationChecklist = {
  'or-cr': false,
  'ctpl-insurance': false,
  'pmvic-emission': false,
};
