import { Link } from 'expo-router'
import React from 'react'
import { Text, View } from 'react-native'

const home = () => {
  return (
    <View>
      <Text>Today:</Text>
      <Link href='./child-attendance'> Fill out child's attendance </Link>
    </View>
  )
}

export default home