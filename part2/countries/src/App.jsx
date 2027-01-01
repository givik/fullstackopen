import { useState, useEffect } from 'react';
import axios from 'axios';

const App = () => {
  const [countries, setCountries] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCountries, setFilteredCountries] = useState([]);
  const [notification, setNotification] = useState(null);
  const [weatherData, setWeatherData] = useState(null);

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then((response) => {
        setCountries(response.data);
      })
      .catch((error) => {
        setNotification('Error fetching countries');
      });
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();

    setNotification(null);
    setWeatherData(null);

    if (countries.length === 0) {
      setNotification('No countries available to search');
      return;
    }

    const filtered = countries.filter((country) =>
      country.name.common.toLowerCase().includes(searchTerm.toLowerCase()),
    );

    if (filtered.length > 10) {
      setNotification('Too many matches, specify another filter');
      return;
    }

    if (filtered.length === 0) {
      setNotification('No countries found');
    } else {
      setFilteredCountries(filtered);
      setNotification(null);
    }
  };

  const handleShowCountry = (country) => {
    setFilteredCountries([country]);
    const api_key = import.meta.env.VITE_SOME_KEY;
    axios
      .get(`https://api.openweathermap.org/data/2.5/weather?q=${country.capital}&appid=${api_key}`)
      .then((response) => {
        setWeatherData(response.data);
      })
      .catch((error) => {
        console.error('Error fetching weather data:', error);
      });
  };

  return (
    <form onSubmit={handleSubmit}>
      find countries{' '}
      <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
      {filteredCountries.length === 1 && (
        <div>
          <h2>{filteredCountries[0].name.common}</h2>
          <p>Capital {filteredCountries[0].capital}</p>
          <p>Area {filteredCountries[0].area}</p>

          <h2>Languages</h2>
          <ul>
            {Object.values(filteredCountries[0].languages).map((language) => (
              <li key={language}>{language}</li>
            ))}
          </ul>

          <img
            src={filteredCountries[0].flags.png}
            alt={`Flag of ${filteredCountries[0].name.common}`}
          />
        </div>
      )}
      {filteredCountries.length > 1 && (
        <ul>
          {filteredCountries.map((country) => {
            return (
              <li key={country.name.common}>
                {country.name.common}{' '}
                <button onClick={() => handleShowCountry(country)}>show</button>
              </li>
            );
          })}
        </ul>
      )}
      {weatherData && (
        <div>
          <h2>Weather in {weatherData.name}</h2>
          <p>Temperature: {weatherData.main.temp} K</p>
          <img
            src={`http://openweathermap.org/img/wn/${weatherData.weather[0].icon}@2x.png`}
            alt={`Weather icon for ${weatherData.name}`}
          />
          <p>Wind Speed: {weatherData.wind.speed} m/s</p>
        </div>
      )}
      {notification && <p>{notification}</p>}
    </form>
  );
};

export default App;
