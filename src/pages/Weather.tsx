import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Cloud, Droplets, Wind, Sun, CloudRain, Thermometer, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface CurrentWeather {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  rainfall: number;
  location: string;
}

interface ForecastDay {
  day: string;
  date: string;
  temp: number;
  minTemp: number;
  condition: string;
  rain: number;
}

const Weather = () => {
  const [location, setLocation] = useState("Mumbai");
  const [currentWeather, setCurrentWeather] = useState<CurrentWeather | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchWeather = async (city: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('weather', {
        body: { location: city }
      });

      if (error) throw error;

      setCurrentWeather(data.current);
      setForecast(data.forecast);
    } catch (error: any) {
      console.error('Weather fetch error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch weather data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(location);
  }, []);

  const handleSearch = () => {
    if (location.trim()) {
      fetchWeather(location);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 text-foreground">Weather & Rainfall Forecast</h1>
          <p className="text-lg text-muted-foreground">Real-time weather updates for smart farming decisions</p>
        </div>

        <div className="max-w-4xl mx-auto mb-8">
          <div className="flex gap-2">
            <Input
              placeholder="Enter your location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
            </Button>
          </div>
        </div>

        {currentWeather && (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto mb-8">
              <Card className="md:col-span-2 lg:col-span-3 bg-gradient-to-br from-accent/20 to-accent/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-2xl">
                    <Cloud className="h-8 w-8 text-accent" />
                    Current Weather - {currentWeather.location}
                  </CardTitle>
                  <CardDescription>Live conditions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="flex flex-col items-center p-4 bg-background rounded-lg">
                      <Thermometer className="h-8 w-8 text-primary mb-2" />
                      <p className="text-3xl font-bold">{currentWeather.temp}°C</p>
                      <p className="text-sm text-muted-foreground">Temperature</p>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-background rounded-lg">
                      <Sun className="h-8 w-8 text-secondary mb-2" />
                      <p className="text-lg font-semibold">{currentWeather.condition}</p>
                      <p className="text-sm text-muted-foreground">Condition</p>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-background rounded-lg">
                      <Droplets className="h-8 w-8 text-accent mb-2" />
                      <p className="text-3xl font-bold">{currentWeather.humidity}%</p>
                      <p className="text-sm text-muted-foreground">Humidity</p>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-background rounded-lg">
                      <Wind className="h-8 w-8 text-primary mb-2" />
                      <p className="text-3xl font-bold">{currentWeather.windSpeed}</p>
                      <p className="text-sm text-muted-foreground">Wind km/h</p>
                    </div>
                    <div className="flex flex-col items-center p-4 bg-background rounded-lg">
                      <CloudRain className="h-8 w-8 text-accent mb-2" />
                      <p className="text-3xl font-bold">{currentWeather.rainfall}</p>
                      <p className="text-sm text-muted-foreground">Rain mm</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="max-w-6xl mx-auto">
              <h2 className="text-2xl font-bold mb-6 text-foreground">4-Day Forecast</h2>
              <div className="grid md:grid-cols-4 gap-4">
                {forecast.map((day, idx) => (
                  <Card key={idx} className="hover:shadow-lg transition-all">
                    <CardHeader>
                      <CardTitle className="text-lg">{day.day}</CardTitle>
                      <CardDescription className="text-xs">{new Date(day.date).toLocaleDateString()}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div>
                        <p className="text-3xl font-bold text-primary">{day.temp}°C</p>
                        <p className="text-sm text-muted-foreground">Low: {day.minTemp}°C</p>
                      </div>
                      <p className="text-muted-foreground">{day.condition}</p>
                      <div className="flex items-center gap-2 text-accent">
                        <Droplets className="h-4 w-4" />
                        <span className="text-sm">{day.rain}% rain</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Weather;
