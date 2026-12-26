import type {
  AnonymousBusinessCategory,
  GenericPreviewAsset,
  InternalShowcaseCtaRoute,
  PublicIntegrationType,
  VerifiedPublicFeature,
} from './types';

/**
 * PHASE 7 — Clearly Labeled Illustrative Use-Case Templates.
 *
 * Displayed ONLY when no verified ANONYMOUS customer records have been activated yet,
 * and ALWAYS explicitly labeled as illustrative architecture examples (never presented
 * as real individual customer accounts or invented statistics).
 */
export interface IllustrativeImplementationTemplate {
  templateId: string;
  businessCategory: AnonymousBusinessCategory;
  integrationType: Exclude<PublicIntegrationType, 'INTERNAL_PROJECT'>;
  titleKey:
    | 'tpl1Title'
    | 'tpl2Title'
    | 'tpl3Title'
    | 'tpl4Title'
    | 'tpl5Title';
  descKey:
    | 'tpl1Desc'
    | 'tpl2Desc'
    | 'tpl3Desc'
    | 'tpl4Desc'
    | 'tpl5Desc';
  ctaKey:
    | 'ctaExploreWhiteLabel'
    | 'ctaExploreApi'
    | 'ctaExploreReseller'
    | 'ctaDiscoverAutomatedDelivery'
    | 'ctaExploreWinols';
  ctaRoute: InternalShowcaseCtaRoute;
  previewImage: GenericPreviewAsset;
  capabilities: VerifiedPublicFeature[];
}

export const ILLUSTRATIVE_IMPLEMENTATION_TEMPLATES: readonly IllustrativeImplementationTemplate[] = [
  {
    templateId: 'tpl-white-label-portal',
    businessCategory: 'performance_tuning_company',
    integrationType: 'FULL_WHITE_LABEL',
    titleKey: 'tpl1Title',
    descKey: 'tpl1Desc',
    ctaKey: 'ctaExploreWhiteLabel',
    ctaRoute: '/white-label-tuning-portal',
    previewImage: '/screenshots/customer-dashboard.png',
    capabilities: ['custom_branding', 'automated_delivery', 'payment_integration'],
  },
  {
    templateId: 'tpl-api-automation',
    businessCategory: 'ecu_file_service_provider',
    integrationType: 'API_ONLY',
    titleKey: 'tpl2Title',
    descKey: 'tpl2Desc',
    ctaKey: 'ctaExploreApi',
    ctaRoute: '/api-integration',
    previewImage: '/screenshots/Workflow_dark.png',
    capabilities: ['api_integration', 'intelligent_file_matching', 'automated_delivery'],
  },
  {
    templateId: 'tpl-hybrid-dealer-network',
    businessCategory: 'tuning_dealer_network',
    integrationType: 'HYBRID',
    titleKey: 'tpl3Title',
    descKey: 'tpl3Desc',
    ctaKey: 'ctaExploreReseller',
    ctaRoute: '/reseller-management',
    previewImage: '/screenshots/admin-customers.png',
    capabilities: ['reseller_management', 'api_integration', 'custom_branding'],
  },
  {
    templateId: 'tpl-workshop-portal',
    businessCategory: 'chiptuning_workshop',
    integrationType: 'FULL_WHITE_LABEL',
    titleKey: 'tpl4Title',
    descKey: 'tpl4Desc',
    ctaKey: 'ctaDiscoverAutomatedDelivery',
    ctaRoute: '/automated-file-service',
    previewImage: '/screenshots/customer-new-file.png',
    capabilities: ['custom_branding', 'automated_delivery', 'winols_lua'],
  },
  {
    templateId: 'tpl-software-api-platform',
    businessCategory: 'automotive_software_platform',
    integrationType: 'API_ONLY',
    titleKey: 'tpl5Title',
    descKey: 'tpl5Desc',
    ctaKey: 'ctaExploreWinols',
    ctaRoute: '/winols-automation',
    previewImage: '/screenshots/admin-evc-credentials.png',
    capabilities: ['api_integration', 'winols_lua', 'evc_integration'],
  },
] as const;
