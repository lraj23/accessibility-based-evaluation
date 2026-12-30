import http from "http";
import fs from "fs";

console.log("Evaluating Transportation Routes Based on Accessibility");

const web_paths = {
	"/": ["index.html", "text/html"],
	"/index.css": ["index.css", "text/css"],
	"/index.js": ["index.js", "text/javascript"]
};

const server = http.createServer(async (req, res) => {
	if (Object.keys(web_paths).includes(req.url.split("?")[0])) {
		req.url = req.url.split("?")[0];
		return fs.readFile("./web/" + web_paths[req.url][0], (err, data) => {
			if (err) {
				console.error(err);
				res.writeHead(404, {
					"Content-Type": "text/plain"
				});
				return res.end("404 Not Found");
			}
			res.writeHead(200, {
				"Content-Type": web_paths[req.url][1]
			});
			res.end(data);
		});
	}
	res.writeHead(404, {
		"Content-Type": "text/plain"
	});
	return res.end("404 Not Found");
});

server.listen(3000, _ => {
	console.log("Server running at " + "http://localhost:3000");
});