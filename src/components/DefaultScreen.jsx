import React, { useState, useEffect } from 'react'
import CardLayout from './CardLayout';
import Temperature from "../assets/images/temperature.svg";
import Eye from "../assets/images/eye.svg";
import ThermoMini from "../assets/images/temperature-mini.svg";
import Windy from "../assets/images/Windy.svg";
import Water from "../assets/images/water.svg";
import Cloud from "../assets/images/cloud.svg";
import Search from "../assets/images/search.svg";
import { weatherCodesMapping } from '../util';
import moment from "moment";




const DefaultScreen = ({ currentWeatherData, forecastLocation, onClickHandler }) => {
    const [searchCityText, setSearchCityText] = useState("");
    const [suggestions, setSuggestions] = useState("");

    const fetchSuggestions = async function(label) {
        const response = await fetch(`https://nominatim.openstreetmap.org/search.php?q=${label}&format=json&addressdetails=1`);

        const data = await response.json();
        const tempSuggestions = [];

        data.forEach((data) => {
            tempSuggestions.push({
                label:`${data.name}, ${data?.address?.state}, ${data?.address?.country}`,
                lat:data.lat,
                lon:data.lon,
            });
        });
        setSuggestions(tempSuggestions);
    };

    useEffect(() => {
      const timeout = setTimeout(() => {
        fetchSuggestions(searchCityText);
      },300);
    
      return () => clearTimeout(timeout); 
    }, [searchCityText]);
    

  return (
    <div className='home-main-div'>
        <div className='default-home-container'>
            <CardLayout>
                {currentWeatherData?. length && currentWeatherData[0] && (
                <>
                {/* Place, Sunny, Day and Date */}
                <div className='default-card-city'>
                    <img src={weatherCodesMapping[
                        currentWeatherData[0]?.value.weatherCode].img
                    } 
                    alt="Sunny" />
                    <div>
                        <p className='city-name'>{forecastLocation?.label}</p>
                        <p className='date-today'>{moment().format("dddd DD/MM/YYYY")}                           
                        </p>
                    </div>
                </div>
                {/* Temp Container */}
                <div className='temp-container'>
                    <img src= {Temperature} alt="thermometer-img" />
                    <div>
                        <p style={{ fontSize: "144px"}}>{parseFloat(
                            currentWeatherData[0].value.temperature2m
                        ).toFixed(0)}</p>
                        <p className='text-capitalize'> {currentWeatherData[0].value.weatherCondition} </p>
                    </div>
                    <p style={{
                        fontSize: "24px",
                        alignSelf: "start",
                        paddingTop:"45px"

                    }}>
                        °C
                    </p>
                </div>
                {/* Visibility and Feels Like */}
                <div style={{
                    display:'flex',
                    alignItems:'center',
                    marginTop:'60px',
                    width:'100%',
                    columnGap:'16px',
                }}>
                    <div className='weather-info-subtile'>
                        <div className='flex'>
                            <img src= {Eye} alt="" />
                            <p className='weather-params-label'>Visibility</p>
                        </div>
                        <p> {(
                            Math.floor(currentWeatherData[0].value?.visibility) / 1000
                        ).toFixed(0)}{" "} </p>
                    </div>
                    <p>|</p>
                    <div className="weather-info-subtile">
                        <div className="flex">
                            <img src= {ThermoMini} />
                            <p className='weather-params-label'>Feels Like</p>
                        </div>
                        <p>{
                            Math.floor(currentWeatherData[0].value?.apparentTemperature
                        ).toFixed(0)}{" "}°C</p>
                    </div>
                </div>
                {/* Humidity and Wind */}
                <div style={{
                    display:'flex',
                    alignItems:'center',
                    marginTop:'24px',
                    width:'100%',
                    columnGap:'16px',
                }}>
                    <div className='weather-info-subtile'>
                        <div className="flex">
                            <img src= {Water} />
                            <p className='weather-params-label'>Humidity</p>
                        </div>
                        <p> {currentWeatherData[0].value?.humidity} %</p>
                    </div>
                    <p>|</p>
                    <div className="weather-info-subtile">
                        <div className='flex'>
                            <img src= {Windy} />
                            <p className='weather-params-label'>Wind</p>
                        </div>
                        <p> {Math.floor(currentWeatherData[0].value?.windSpeed)} km/h</p>
                    </div>
                </div>
                </>
                )}
            </CardLayout>
            <CardLayout>
                {/* Search Card Layout */}
                
                <div className="search-card">
                {/* Cloud Image */}
                <div className="flex justify-center">
                    <img src={Cloud} alt="cloud-image" />
                </div>

                {/* Search Icon and input tag */}
                <div className="search-city-container city-results">
                    <img src={Search} alt="Search icons" />
                    <input 
                    type="text"
                    className='city-input'
                    placeholder='Search City'
                    value={searchCityText}
                    onChange={(e)=> setSearchCityText(e.target.value)} />
                </div>

                {/* Suggestions Lists */}
                <div className="search-city-suggestions">
                    {suggestions?.length > 0 && suggestions.map((suggestionItem, suggestionIndex)=>
                     suggestionIndex < 4 ? (
                    <p className='suggested-label' key={suggestionIndex} 
                    onClick={() => onClickHandler(suggestionItem)} > 
                    {suggestionItem.label} 
                    </p>
                     ):null
                    )}
                </div>
                </div>
            </CardLayout>
        </div>
        </div>    
  );
};

export default DefaultScreen;