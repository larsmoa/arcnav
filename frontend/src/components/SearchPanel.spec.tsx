import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SearchPanel from './SearchPanel';
import { SatelliteSearchParams } from '../types/satellite';

describe('SearchPanel', () => {
  it('should render search form', () => {
    // Arrange
    const mockOnSearch = vi.fn();

    // Act
    render(<SearchPanel onSearch={mockOnSearch} loading={false} />);

    // Assert
    expect(screen.getByText('Search Satellite Imagery')).toBeInTheDocument();
    expect(screen.getByLabelText(/Mission/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Start Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/End Date/i)).toBeInTheDocument();
  });

  it('should call onSearch with correct parameters when form is submitted', async () => {
    // Arrange
    const mockOnSearch = vi.fn().mockResolvedValue(undefined);
    render(<SearchPanel onSearch={mockOnSearch} loading={false} />);

    // Act
    const submitButton = screen.getByRole('button', { name: /Search/i });
    fireEvent.click(submitButton);

    // Assert
    await waitFor(() => {
      expect(mockOnSearch).toHaveBeenCalledOnce();
      expect(mockOnSearch).toHaveBeenCalledWith(
        expect.objectContaining({
          bbox: expect.any(Array),
          startDate: expect.any(String),
          endDate: expect.any(String),
          mission: expect.any(String),
        } as Partial<SatelliteSearchParams>)
      );
    });
  });

  it('should disable submit button when loading', () => {
    // Arrange
    const mockOnSearch = vi.fn();

    // Act
    render(<SearchPanel onSearch={mockOnSearch} loading={true} />);

    // Assert
    const submitButton = screen.getByRole('button', { name: /Searching.../i });
    expect(submitButton).toBeDisabled();
  });

  it('should update cloud cover value when slider is changed', () => {
    // Arrange
    const mockOnSearch = vi.fn();
    render(<SearchPanel onSearch={mockOnSearch} loading={false} />);

    // Act
    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '50' } });

    // Assert
    expect(screen.getByText(/Max Cloud Cover: 50%/i)).toBeInTheDocument();
  });

  it('should update mission when dropdown is changed', () => {
    // Arrange
    const mockOnSearch = vi.fn();
    render(<SearchPanel onSearch={mockOnSearch} loading={false} />);

    // Act
    const missionSelect = screen.getByLabelText(/Mission/i);
    fireEvent.change(missionSelect, { target: { value: 'sentinel-1' } });

    // Assert
    expect(missionSelect).toHaveValue('sentinel-1');
  });
});

