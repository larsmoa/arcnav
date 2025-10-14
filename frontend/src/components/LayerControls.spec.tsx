import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LayerControls from './LayerControls';

describe('LayerControls', () => {
  it('should render layer controls', () => {
    // Arrange
    const mockToggleOSM = vi.fn();
    const mockToggleSatellite = vi.fn();

    // Act
    render(
      <LayerControls
        showOSM={true}
        showSatellite={false}
        onToggleOSM={mockToggleOSM}
        onToggleSatellite={mockToggleSatellite}
      />
    );

    // Assert
    expect(screen.getByText('Map Layers')).toBeInTheDocument();
    expect(screen.getByLabelText('OpenStreetMap')).toBeInTheDocument();
    expect(screen.getByLabelText('Satellite Imagery')).toBeInTheDocument();
  });

  it('should reflect OSM checkbox state', () => {
    // Arrange
    const mockToggleOSM = vi.fn();
    const mockToggleSatellite = vi.fn();

    // Act
    render(
      <LayerControls
        showOSM={true}
        showSatellite={false}
        onToggleOSM={mockToggleOSM}
        onToggleSatellite={mockToggleSatellite}
      />
    );

    // Assert
    const osmCheckbox = screen.getByLabelText('OpenStreetMap') as HTMLInputElement;
    expect(osmCheckbox.checked).toBe(true);
  });

  it('should call onToggleOSM when OSM checkbox is clicked', () => {
    // Arrange
    const mockToggleOSM = vi.fn();
    const mockToggleSatellite = vi.fn();
    render(
      <LayerControls
        showOSM={true}
        showSatellite={false}
        onToggleOSM={mockToggleOSM}
        onToggleSatellite={mockToggleSatellite}
      />
    );

    // Act
    const osmCheckbox = screen.getByLabelText('OpenStreetMap');
    fireEvent.click(osmCheckbox);

    // Assert
    expect(mockToggleOSM).toHaveBeenCalledOnce();
  });

  it('should call onToggleSatellite when satellite checkbox is clicked', () => {
    // Arrange
    const mockToggleOSM = vi.fn();
    const mockToggleSatellite = vi.fn();
    render(
      <LayerControls
        showOSM={true}
        showSatellite={false}
        onToggleOSM={mockToggleOSM}
        onToggleSatellite={mockToggleSatellite}
      />
    );

    // Act
    const satelliteCheckbox = screen.getByLabelText('Satellite Imagery');
    fireEvent.click(satelliteCheckbox);

    // Assert
    expect(mockToggleSatellite).toHaveBeenCalledOnce();
  });
});

