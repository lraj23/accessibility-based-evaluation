import { LeafletMap, TileLayer } from "leaflet";

const map = new LeafletMap("map");
new TileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
	maxZoom: 19,
	attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\">OpenStreetMap</a>"
}).addTo(map);

let accuracy = 0;
let coords = {
	latitude: 34.023,
	longitude: -117.684
}, zoom = 17; // Chino High School
accuracy = 1;
map.setView([coords.latitude, coords.longitude], zoom);

const get_coords = async _ => await fetch("https://geolocation-db.com/json/").then(response => response.json());
if (accuracy < 2) {
	coords = await get_coords();
	zoom = 10;
	accuracy = 2;
	map.setView([coords.latitude, coords.longitude], zoom);
}

if (navigator.geolocation) {
	navigator.geolocation.getCurrentPosition(
		pos => {
			coords = pos.coords;
			zoom = 16;
			accuracy = 3;
			map.setView([coords.latitude, coords.longitude], zoom);
		},
		null,
		{
			enableHighAccuracy: true,
			timeout: 10000,
			maximumAge: 0
		}
	);
}