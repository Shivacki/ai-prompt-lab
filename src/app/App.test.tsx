import { render, screen } from '@testing-library/react';
import { App } from './App';
describe('App', () => {
  it('отображает заголовок и inline-упражнение', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Prompt Lab' })).toBeInTheDocument();
    expect(screen.getByText('Проверка интуиции')).toBeInTheDocument();
  });
});
