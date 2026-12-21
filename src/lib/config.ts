export interface ConfigVariableStatus {
  key: string;
  label: string;
  configured: boolean;
  requiredForMeta: boolean;
}

export interface ConfigStatus {
  metaReady: boolean;
  configuredCount: number;
  totalMetaCount: number;
  variables: ConfigVariableStatus[];
}

function hasValue(key: string): boolean {
  const val = process.env[key];
  return typeof val === "string" && val.trim().length > 0;
}

export function getConfigStatus(): ConfigStatus {
  const variables: ConfigVariableStatus[] = [
    {
      key: "META_APP_SECRET",
      label: "Signature webhook (HMAC)",
      configured: hasValue("META_APP_SECRET"),
      requiredForMeta: true,
    },
    {
      key: "META_VERIFY_TOKEN",
      label: "Vérification webhook (GET)",
      configured: hasValue("META_VERIFY_TOKEN"),
      requiredForMeta: true,
    },
    {
      key: "META_PAGE_ACCESS_TOKEN",
      label: "Token d'accès Meta Graph",
      configured: hasValue("META_PAGE_ACCESS_TOKEN"),
      requiredForMeta: true,
    },
    {
      key: "IG_USER_ID",
      label: "ID compte Instagram Pro",
      configured: hasValue("IG_USER_ID"),
      requiredForMeta: true,
    },
  ];

  const configuredCount = variables.filter((v) => v.configured).length;
  const totalMetaCount = variables.length;

  return {
    metaReady: configuredCount === totalMetaCount,
    configuredCount,
    totalMetaCount,
    variables,
  };
}
