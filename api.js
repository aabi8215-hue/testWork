const API_URL = 'https://6b321eef00e8d94603108da8.mockapi.io/games';

export const getGames = async () => {
  const params = new URLSearchParams();
  params.append('limit', '100');

  const response = await fetch(`${API_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Ошибка загрузки: ${response.status}`);
  }

  return await response.json();
};