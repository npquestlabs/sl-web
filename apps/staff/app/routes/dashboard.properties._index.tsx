import { redirect } from 'react-router';

/** "Properties" opens on the list of properties */
export const clientLoader = () => redirect('/dashboard/properties/complexes');

// Never shown: a route needs a component for its loader to run in the browser
export default function PropertiesIndex() {
  return null;
}
