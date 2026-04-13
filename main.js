$(function() {
    // write your code here
    //use getjson to read the data from the json file
$.getJSON("data.json", function (data) {
        
        // iterate through the top spots
        $.each(data, function(_index, spot) {
            
            // create the Google Maps link using the location array [lat, lon]
            const lat = spot.location[0];
            const lon = spot.location[1];
            const mapLink = `https://www.google.com/maps?q=${lat},${lon}`;

            // construct the table row string
            const row = `
                <tr>
                    <td>${spot.name}</td>
                    <td>${spot.description}</td>
                    <td>
                        <a href="${mapLink}" class="map-button" target="_blank">Open in Google Maps</a>
                    </td>
                </tr>
            `;

            // append the row to your table body
            $(row).appendTo('#spotsTable');
        });
    })
})