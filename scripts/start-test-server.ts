process.env.PORT = process.env.PORT ?? '4173';
process.env.NODE_ENV = 'development';

await import('../server.ts');
