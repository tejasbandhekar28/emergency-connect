import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RippleButton from '../components/ui/RippleButton';
import Spinner from '../components/common/Spinner';
import CountingNumber from '../components/ui/CountingNumber';

describe('RippleButton (Animate UI port)', () => {
  it('renders children and fires onClick', () => {
    let clicked = false;
    render(
      <RippleButton onClick={() => (clicked = true)}>Press me</RippleButton>
    );
    const btn = screen.getByRole('button', { name: /press me/i });
    fireEvent.click(btn);
    expect(clicked).toBe(true);
  });

  it('respects the disabled attribute', () => {
    render(<RippleButton disabled>SOS</RippleButton>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});

describe('Spinner', () => {
  it('shows an optional label', () => {
    render(<Spinner label="Loading contacts…" />);
    expect(screen.getByText('Loading contacts…')).toBeInTheDocument();
  });
});

describe('CountingNumber (Animate UI port)', () => {
  it('renders the starting value', () => {
    render(<CountingNumber number={100} fromNumber={0} suffix="%" />);
    expect(screen.getByText('0%')).toBeInTheDocument();
  });
});
