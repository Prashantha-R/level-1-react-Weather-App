import React, { useEffect, useState } from 'react'
import Header from './components/Header'
import DefaultScreen from './components/DefaultScreen';
import { fetchWeatherApi } from 'openmeteo';
import { weatherCodesMapping } from './util.js';
import SearchResult from './components/SearchResult.jsx';

const App = () => {

const [dailyForecast, setDailyForecast] = useState(null);
const [hourlyForecast, setHourlyForecast] = useState(null);
const [dataLoading, setDataLoading] = useState(false);
const [forecastLocation, setForecastLocation] = useState({
  label:"London",
  lat:51.5085,
  lon:-0.1257,
});

const [showResultScreen, setShowResultScreen] = useState(false);

  const filterAndFlagClosestTime = function(data){
    // console.log(data);
    const currentDate = new Date();
    const entries = Object.entries(data);
    // console.log(entries);
    //[['time', "{obj.values}"],['time2', "{obj.values2}"]]

    const todayData = entries.filter(([dataString]) => {
      const date = new Date(dataString);//Converting String to date
      return(
        date.getDate() === currentDate.getDate() &&
        date.getMonth() === currentDate.getMonth() &&
        date.getFullYear() === currentDate.getFullYear()
      );
    });
    // console.log(todayData);//19 data morning 5;30 am to 11;30 ist

    let closestTimeDiff = Math.abs(currentDate - new Date(todayData[0][0]));
    let closestTimeDiffIndex = 0;

    todayData.forEach(([dataString],index)=>{
      const timeDiff = Math.abs(currentDate - new Date(dataString));
      if (timeDiff < closestTimeDiff) {
        closestTimeDiff = timeDiff;
        closestTimeDiffIndex = index;
      }
      // console.log(closestTimeDiff);
      // console.log(closestTimeDiffIndex);
    });
    //Add a flag to the closest time entry
    const result = todayData.map(([dataString, value], index) => ({
      date: dataString,
      value,
      isClosestTime : index === closestTimeDiffIndex,
    }));
    
    // console.log(result);
    return result;
    
  }

  function processData(hourly, daily){
    function convertTimeToObjectArray(times,values){
      //Early return if no data
      if (!times || !values || !values.weatherCode) {
        return{};
      }

      const obj = {};

      times.forEach((time, timeIndex)=>{
        if (!time) return;
          
        const weatherProperties = {};

        Object.keys(values).forEach((property) => {
          if (values[property] && values[property] [timeIndex] !== undefined) {
            weatherProperties[property]= values[property][timeIndex]
 
          }
        })
        const weatherCode = values.weatherCode[timeIndex];
        const weatherCondition = weatherCodesMapping[weatherCode]?.label;

        obj[time] = {
              ...weatherProperties,
              weatherCondition,
            }
      })

      return obj;

      
    }

    const dailyData = convertTimeToObjectArray(daily.time, {
      weatherCode: daily.weatherCode,
      temperature2mMax: daily.temperature2mMax,
      temperature2mMin: daily.temperature2mMin,
      apparentTemperatureMax: daily.apparentTemperatureMax,
      uvIndexMax: daily.uvIndexMax,
      apparentTemperatureMin: daily.apparentTemperatureMin,
      precipitationSum: daily.precipitationSum,
      windDirection10mDominant: daily.windDirection10mDominant,
      windSpeed10mMax: daily.windSpeed10mMax,
    });

    const hourlyFormatted = convertTimeToObjectArray(hourly.time,{
      temperature2m: hourly.temperature2m,
      visibility: hourly.visibility,
      windDirection10: hourly.windDirection10,
      apparentTemperature: hourly.apparentTemperature , 
      percipitationSum: hourly.percipitationSum,
      humidity: hourly.humidity,
      windSpeed: hourly.windSpeed,
      weatherCode: hourly.weatherCode,

    });

    const hourlyData = filterAndFlagClosestTime(hourlyFormatted);
    return { hourlyData, dailyData };
  }

  const fetchWeather = async (lat, lon, switchToResultScreen) => {
    const params = {
      latitude: lat ?? 26.6139,
      longitude: lon ?? 77.209,
      hourly:[
        'temperature_2m',
        'weather_code',
        'visibility',
        'wind_direction_10m',
        'apparent_temperature',
        'precipitation_probability',
        'relative_humidity_2m',
        'wind_speed_10m',
      ],

      daily:[
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'apparent_temperature_max',
        'uv_index_max',
        'apparent_temperature_min',
        'precipitation_sum',
        'wind_speed_10m_max',
        'wind_direction_10m_dominant',

      ],
    timezone:"auto",
    };
    const url = "https://api.open-meteo.com/v1/forecast";
    const responses = await fetchWeatherApi(url, params);

    // Helper function to form time ranges
    const range = (start, stop, step) =>
    Array.from({ length: (stop - start) / step }, (_, i) => start + i * step);

    // Process first location. Add a for-loop for multiple locations or weather models
    const response = responses[0];

    // Attributes for timezone and location
    const utcOffsetSeconds = response.utcOffsetSeconds();

    const hourly = response.hourly();
    const daily = response.daily();

    const weatherData = {
      hourly:{
        time:range(
          Number(hourly.time()),
          Number(hourly.timeEnd()),
          hourly.interval()
        ).map((t)=> new Date((t + utcOffsetSeconds) * 1000)),
        temperature2m:hourly.variables(0).valuesArray(),
        weatherCode:hourly.variables(1).valuesArray(),
        visibility:hourly.variables(2).valuesArray(),
        windDirection10m:hourly.variables(3).valuesArray(),
        apparentTemperature:hourly.variables(4).valuesArray(),
        precipitation_probability:hourly.variables(5).valuesArray(),
        humidity:hourly.variables(6).valuesArray(),
        windSpeed:hourly.variables(7).valuesArray(),

      },

        daily:{
        time:range(
          Number(daily.time()),
          Number(daily.timeEnd()),
          daily.interval()
        ).map((t)=> new Date((t + utcOffsetSeconds) * 1000)),
        weatherCode: daily.variables(0).valuesArray(),
        temperature2mMax: daily.variables(1).valuesArray(),
        temperature2mMin: daily.variables(2).valuesArray(),
        apparentTemperatureMax: daily.variables(3).valuesArray(),
        apparentTemperatureMin: daily.variables(4).valuesArray(),
        uvIndexMax: daily.variables(5).valuesArray(), 
        precipitationSum: daily.variables(6).valuesArray(),
        windSpeed10mMax: daily.variables(7).valuesArray(),
        windDirection10mDominant: daily.variables(8).valuesArray(),
      },
    };

    // console.log(weatherData);
    const { hourlyData, dailyData } = processData(
      weatherData.hourly,
      weatherData.daily);

      // console.log("Hourly:", hourlyData);
      // console.log("Daily", dailyData);
      
      
    
      setDailyForecast(dailyData);
      setHourlyForecast(hourlyData); 
      setDataLoading(false);
      if (switchToResultScreen) {
        setShowResultScreen(true);
      };
  };
  useEffect(() => {
    try {
      setDataLoading(true);
      fetchWeather();
    } catch (error) {
      console.error(error.message);
    }finally{
      setDataLoading(false);
    }
  }, []);

  const clickHandler = (searchItem) => {
    setDataLoading(true); 
    setForecastLocation({
      label:searchItem.label,
      lat:searchItem.lat,
      lon:searchItem.lon,
    });
    fetchWeather(searchItem.lat, searchItem.lon, true);
  };
  

  return (
    <div className='app'>
      <Header/>
      {!dataLoading && !showResultScreen && (
        <DefaultScreen 
          currentWeatherData = {
             hourlyForecast?.length 
             ? hourlyForecast.filter((hour) => hour.isClosestTime)
              : [] 
            } 
            forecastLocation={forecastLocation}
            onClickHandler={clickHandler}
          />
        )}

        {showResultScreen && !dataLoading && (
          <SearchResult 
            currentWeatherData={
            hourlyForecast?.length
              ? hourlyForecast.filter((hour) => hour.isClosestTime) 
              : []
        }
        dailyForecast={dailyForecast}
        forecastLocation={forecastLocation}
         /> 
          )}
      <p className="copyright-text">&copy; WSA. All right reserved</p>
      </div>
  );
}
export default App;