// app/index.js
import { Redirect } from 'expo-router';

export default function Index() {
  // Saat app dibuka, langsung arahkan ke /login
  return <Redirect href="/login" />;
}
