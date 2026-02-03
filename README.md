# Image Processing Lab

An interactive image processing and histogram visualization tool built with React and TypeScript.

## Features

- **Image Upload**: Upload your own images for processing
- **Real-time Processing**: Apply various image transformations instantly
- **Histogram Visualization**: View input and output histograms side by side
- **Interactive Controls**: Adjust parameters for each transformation

## Transformations

1. **None** - Original image
2. **Negative** - Invert image colors
3. **Log Transformation** - Apply logarithmic scaling for dynamic range compression
4. **Power Law (Gamma)** - Gamma correction for brightness adjustment
5. **Contrast Stretching** - Piecewise linear contrast enhancement
6. **Intensity Level Slicing** - Highlight specific intensity ranges
7. **Bit-Plane Slicing** - Visualize individual bit planes (0-7)
8. **Histogram Equalization** - Automatic contrast enhancement using histogram equalization

## Usage

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```