import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import { healthRouter } from './health';

describe('Health Routes', () => {
  const app = express();
  app.use('/health', healthRouter);

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      // Arrange & Act
      const response = await request(app).get('/health');

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('service', 'satellite-mapping-backend');
    });
  });

  describe('GET /health/ready', () => {
    it('should return ready status', async () => {
      // Arrange & Act
      const response = await request(app).get('/health/ready');

      // Assert
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'ready');
      expect(response.body).toHaveProperty('timestamp');
    });
  });
});

