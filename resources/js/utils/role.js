export const ROLES = [
    { value: 'admin', label: 'Admin', displayName: 'Administrador', color: '#112D4E', bg: '#EEF2F7' },
    { value: 'vendedor', label: 'Vendedor', displayName: 'Vendedor', color: '#24B1B1', bg: '#f0fdfa' },
];

export const getRoleConfig = (role) => (
    ROLES.find((item) => item.value === role) ?? ROLES[1]
);

export const getRoleDisplayName = (role) => getRoleConfig(role).displayName;
