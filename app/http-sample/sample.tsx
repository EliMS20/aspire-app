{/* remove this in the final app */}

import React, { useEffect } from 'react';
import { Text, View } from 'react-native';

export default function App() {

  const getData = async () => {
    try {
      {/* Insert your local machine IP into fetch 
        use ipconfig in windows powershell and get the IPv4 address
            for wireless LAN
        port 3000 is usually the port the server is listening on
            double check server
      */}
      const response = await fetch('http://192.168.x.x:3000');
      const text = await response.text();
      console.log(text);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  return (
    <View>
      <Text>Check console for response</Text>
    </View>
  );
}