export function notFound(_req, res) {
  res.status(404).json({ message: 'Ruta no encontrada.' });
}
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ message: err.message || 'Error interno del servidor.' });
}
