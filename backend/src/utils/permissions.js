export const permissionsCatalog = [
  ['dashboard.ver', 'Ver dashboard'],
  ['clientes.ver', 'Consultar clientes'],
  ['clientes.crear', 'Crear clientes'],
  ['clientes.editar', 'Editar clientes'],
  ['clientes.inactivar', 'Inactivar clientes'],
  ['equipos.ver', 'Consultar equipos'],
  ['equipos.crear', 'Crear equipos'],
  ['equipos.editar', 'Editar equipos'],
  ['equipos.cambiar_estado', 'Cambiar estado de equipos'],
  ['equipos.historial', 'Consultar historial de equipos'],
  ['estados.ver', 'Consultar estados'],
  ['estados.gestionar', 'Gestionar estados'],
  ['ordenes_compra.ver', 'Consultar órdenes de compra'],
  ['ordenes_compra.crear', 'Crear órdenes de compra'],
  ['ordenes_compra.editar', 'Editar órdenes de compra'],
  ['ordenes_trabajo.ver', 'Consultar órdenes de trabajo'],
  ['ordenes_trabajo.crear', 'Crear órdenes de trabajo'],
  ['ordenes_trabajo.editar', 'Editar órdenes de trabajo'],
  ['usuarios.ver', 'Consultar usuarios'],
  ['usuarios.crear', 'Crear usuarios'],
  ['usuarios.editar', 'Editar usuarios'],
  ['permisos.gestionar', 'Gestionar permisos'],
  ['bitacora.ver', 'Consultar bitácora'],
  ['notificaciones.ver', 'Consultar notificaciones']
];

export const rolePermissions = {
  administrador: permissionsCatalog.map(([name]) => name),
  recepcionista: [
    'dashboard.ver', 'clientes.ver', 'clientes.crear', 'clientes.editar',
    'ordenes_compra.ver', 'ordenes_compra.crear', 'ordenes_compra.editar',
    'ordenes_trabajo.ver', 'ordenes_trabajo.crear', 'notificaciones.ver'
  ],
  almacenista: [
    'dashboard.ver', 'clientes.ver', 'equipos.ver', 'equipos.crear', 'equipos.editar',
    'equipos.cambiar_estado', 'equipos.historial', 'estados.ver',
    'ordenes_compra.ver', 'ordenes_trabajo.ver', 'notificaciones.ver'
  ],
  tecnico: [
    'dashboard.ver', 'equipos.ver', 'equipos.cambiar_estado', 'equipos.historial',
    'estados.ver', 'ordenes_trabajo.ver', 'ordenes_trabajo.editar', 'notificaciones.ver'
  ]
};
