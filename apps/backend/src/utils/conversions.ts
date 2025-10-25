export const parseDataLimit = (value: string): number => {
  const match = value.trim().match(/^(\d+)([KMG])$/i);
  if (!match) throw new Error('Formato inválido para limite de dados');
  const amount = Number(match[1]);
  const unit = match[2].toUpperCase();
  const multiplier = unit === 'K' ? 1024 : unit === 'M' ? 1024 ** 2 : 1024 ** 3;
  return amount * multiplier;
};

export const parseDuration = (value: string): number => {
  const match = value.trim().match(/^(\d+)([SMHDW])$/i);
  if (!match) throw new Error('Formato inválido para duração');
  const amount = Number(match[1]);
  const unit = match[2].toUpperCase();
  switch (unit) {
    case 'S':
      return amount;
    case 'M':
      return amount * 60;
    case 'H':
      return amount * 3600;
    case 'D':
      return amount * 86400;
    case 'W':
      return amount * 604800;
    default:
      throw new Error('Unidade inválida');
  }
};

export const normalizeDataLimit = (bytes: number): string => {
  if (bytes >= 1024 ** 3 && bytes % (1024 ** 3) === 0) {
    return `${bytes / 1024 ** 3}G`;
  }
  if (bytes >= 1024 ** 2 && bytes % (1024 ** 2) === 0) {
    return `${bytes / 1024 ** 2}M`;
  }
  if (bytes >= 1024 && bytes % 1024 === 0) {
    return `${bytes / 1024}K`;
  }
  return `${bytes}B`;
};

export const normalizeDuration = (seconds: number): string => {
  if (seconds % 604800 === 0) return `${seconds / 604800}w`;
  if (seconds % 86400 === 0) return `${seconds / 86400}d`;
  if (seconds % 3600 === 0) return `${seconds / 3600}h`;
  if (seconds % 60 === 0) return `${seconds / 60}m`;
  return `${seconds}s`;
};
