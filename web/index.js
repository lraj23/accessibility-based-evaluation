import { LeafletMap, TileLayer, Marker } from "leaflet";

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

// identify location clicked

// source: https://stackoverflow.com/a/27943
const latlngDistToMeters = (lat1, lng1, lat2, lng2) => {
	const R = 6371000; // radius of the earth in meters
	const dLat = deg2rad(lat2 - lat1);  // deg2rad below
	const dLon = deg2rad(lng2 - lng1);
	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
		Math.sin(dLon / 2) * Math.sin(dLon / 2)
		;
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	const d = R * c; // distance in meters
	return d;
}

const deg2rad = deg => deg * Math.PI / 180;

let last_query = 0;
const query_overpass = async query => {
	if (Date.now() - last_query > 2000) {
		last_query = Date.now();
		return await fetch(
			"https://overpass-api.de/api/interpreter",
			{
				method: "POST",
				body: "data=" + encodeURIComponent(query)
			}
		).then(data => data.json());
	}
	return 429;
};

map.on("click", async e => {
	const { lat, lng } = e.latlng, dist = 0.0005;
	const nearby = await query_overpass("[out:json][timeout:25][bbox:" + (lat - dist) + "," + (lng - dist) + "," + (lat + dist) + "," + (lng + dist) + `];
	nwr["footway"="sidewalk"];
	out geom;`);
	if (nearby === 429) return;

	const nodes = nearby.elements.flatMap(way => way.geometry);
	let closest = [Infinity, -1];
	nodes.forEach((node, i) => {
		const distance = latlngDistToMeters(node.lat, node.lon, lat, lng);
		if (distance < closest[0])
			closest = [distance, i];
	});
	if (closest[0] !== Infinity) new Marker([nodes[closest[1]].lat, nodes[closest[1]].lon]).addTo(map);
});