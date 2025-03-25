__DEBUG = true; // Set to false in production

// General Debugging Function
function logDebug(message) {
  if (__DEBUG) {
    // console.log(message);
    try {
      document.getElementById("scormdebug").innerHTML += "<br/>" + message;
    } catch (e) {
      console.error("Error updating debug display: ", e);
    }
  }
}

window.scoresloaded = false;

// Check if jQuery is available, and load it if it's not
if (typeof jQuery === "undefined") {
  loadjquery("/javascript/jquery-3.2.1.min.js", function () {
    $(document).ready(function () {
      initializeScorm();
    });
  });
} else {
  // jQuery is already available
  $(document).ready(function () {
    initializeScorm();
  });
}

$(document).ready(function () {
  // Attach click handler to each sidebar item
  $(".itemList a").on("click", function (e) {
    // Prevent default behavior of the link (if it's a real hyperlink)
    e.preventDefault();

    // Extract the item's ID or data-filepath (e.g., 'scorm' in this case)
    const itemId = $(this).attr("id"); // or use $(this).data('filepath') if needed

    // Log the clicked item
    logDebug(`Sidebar item clicked: ${itemId}`);

    // Call clearServerData() to reset data
    clearServerData();
  });
});

function loadjquery(src, callback) {
  var script = document.createElement("script");
  script.src = src;
  script.onload = callback; // Execute the callback once jQuery is loaded
  script.onerror = function () {
    console.error("Error loading jQuery script.");
  };
  document.head.appendChild(script);
}

function initializeScorm() {
  try {
    if (typeof VST == "undefined") {
      try {
        VST = window.parent.VST;
      } catch (e) {
        logDebug(e);
      }
    }

    if (__DEBUG) {
      document.getElementById("scormdebug").style.display = "none";

      if (!VST) {
        VST = {};
        VST.Book = {};

        if (typeof localStorage.scoredata == "undefined") {
          localStorage.scoredata = "{}";
        }

        VST.Book.reportScores = function (a) {
          var sd = JSON.parse(localStorage.scoredata);
          for (var o in a) {
            sd[a[o].location] = a[o];
          }
          localStorage.scoredata = JSON.stringify(sd);
        };

        VST.Book.getScores = function (a, cb) {
          var toret = [];
          var sd = JSON.parse(localStorage.scoredata);
          for (var o in a) {
            toret.push(sd[a[o]]);
          }
          cb(null, toret);
        };
      }
    }

    if (typeof VST != "undefined" && typeof VST.Book != "undefined") {
      var a = ["scorm_" + 2004];
      var a = ["scorm_" + 1.2];

      VST.Book.getScores(a, function (err, d) {
        if (!window.scoresloaded) {
          window.scoresloaded = true;

          if (d != null) {
            var scormdata;

            for (var i in d) {
              if (d[i] != null && d[i]["location"] == "scorm_" + 2004) {
                scormdata = JSON.parse(d[i]["metadata"]);
              } else if (d[i] != null && d[i]["location"] == "scorm_" + 1.2) {
                scormdata = JSON.parse(d[i]["metadata"]);
              }
            }

            if (scormdata) {
              API.Server.data = scormdata;

              // Set lesson_location from scorm_undefined metadata
              const undefinedData = JSON.parse(
                scoredata["scorm_undefined"].metadata
              );
              API.Server.data["cmi.core.lesson_location"] =
                undefinedData["cmi.core.lesson_location"];
            }
          }
          loadSCORM();
        }
      });
    } else {
      logDebug("no VST loadSCORM");
      loadSCORM();
    }
  } catch (e) {
    loadSCORM();
  }

  // Handle unload events
  $(window).on("beforeunload", function (event) {
    if (API.Server.isInitialized == "true") {
      API.LMSFinish();
    } else if (API_1484_11.Server.isInitialized == "true") {
      API_1484_11.Terminate();
    }
    delete event["returnValue"];
  });
}

// SCORM Loading and Manifest Parsing
function loadSCORM() {
  const contentUrlScorm = localStorage.getItem("scormUrl");
  // Find the last occurrence of '/protected/'
  const protectedContentIndex = contentUrlScorm.indexOf("/protected/");

  if (protectedContentIndex !== -1) {
    const basePath = contentUrlScorm.substring(
      0,
      contentUrlScorm.indexOf(
        "/",
        protectedContentIndex + "/protected/".length
      ) + 1
    );

    // Find the next segment after '/protected/'
    const pathAfterProtectedContent = contentUrlScorm.substring(
      protectedContentIndex
    );

    // Get the first directory after '/protected/', if exists (it should be 'exploring-aws-solutions')
    const nextSegment = pathAfterProtectedContent.split("/")[0];

    // Construct the final imsManifestUrl by using the first segment and appending 'imsmanifest.xml'
    const imsManifestUrl = basePath + nextSegment + "imsmanifest.xml";

    fetch(imsManifestUrl)
      .then((response) => {
        if (!response.ok) throw new Error("Failed to fetch manifest.");
        return response.text();
      })
      .then((manifestText) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(manifestText, "application/xml");
        window.manifest = new ScormManifest(doc);
        getScormVersionFromXml(doc);
        // logDebug("Manifest loaded successfully!");
        var url = new URL(contentUrlScorm);
        // logDebug("location: " + url.toString());
        const resourceId = window.manifest.getResourceAt(0).id;

        if (url.hash === "#" + resourceId) {
          // logDebug("call on hash change");
          // Manually trigger the hash change event
          window.dispatchEvent(new HashChangeEvent("hashchange"));
        } else {
          url.hash = resourceId;
          localStorage.setItem("urlhref", url.href);
          // logDebug("redirect to hash: " + url.href);
          window.dispatchEvent(new HashChangeEvent("hashchange"));
        }
      })
      .catch((error) => logDebug("Error: " + error.message));
  }
}

function ScormManifest(doc) {
  var x_items = doc
    .getElementsByTagName("organizations")[0]
    .getElementsByTagName("organization")[0]
    .getElementsByTagName("item");
  var x_resources = doc
    .getElementsByTagName("resources")[0]
    .getElementsByTagName("resource");

  var that = this;
  this.itemso = {};
  this.itemsa = [];
  this.resourceso = {};
  this.resourcesa = [];
  this.scoso = {};
  this.scosa = [];

  function parseItems(items) {
    var toret = [];
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var o = {};
      o.identifier = item.getAttribute("identifier");
      o.title = item.getElementsByTagName("title")[0];
      o.identifierref = item.getAttribute("identifierref");
      o.parameters =
        item.getAttribute("parameters") == null
          ? ""
          : item.getAttribute("parameters");

      that.itemso[o.identifierref] = o;
      that.itemsa.push(o);
      toret.push(o);
      var citems = item.getElementsByTagName("item");
      o.children = parseItems(citems);
    }
    return toret;
  }

  this.items = parseItems(x_items);

  function parseResources(resources) {
    for (var i = 0; i < resources.length; i++) {
      var o = {};
      o.id = resources[i].getAttribute("identifier");
      o.href = resources[i].getAttribute("href");
      o.scormtype =
        resources[i].getAttribute("adlcp:scormType") ||
        resources[i].getAttribute("adlcp:scormtype");

      if (o.scormtype) {
        that.scoso[o.id] = o;
        that.scosa.push(o);
      }
      that.resourceso[o.id] = o;
      that.resourcesa.push(o);
    }
  }

  parseResources(x_resources);

  this.getResourceAt = function (i) {
    return this.resourcesa[i];
  };

  this.getResourceById = function (id) {
    return this.resourceso[id];
  };

  this.getItemAt = function (i) {
    return this.itemsa[i];
  };

  this.getItemById = function (id) {
    return this.itemso[id];
  };

  this.getScoAt = function (i) {
    return this.scosa[i];
  };

  this.getScoById = function (id) {
    return this.scoso[id];
  };
}

function fetchAdditionalData() {
  const sectionId = localStorage.getItem("sections_id");
  fetch(
    `${window.location.origin}/api/v1/user_activities/${sectionId}/progress`
  )
    .then((response) => {
      if (!response.ok) {
        throw new Error("Failed to fetch additional data");
      }
      return response.json();
    })
    .then((progress) => {
      if (progress.extra_activities.raw_score !== undefined) {
        API.Server.data["cmi.core.lesson_location"] =
          progress.extra_activities.raw_score; // Replace with actual keys
        API.Server.data["cmi.core.suspend_data"] =
          progress.extra_activities.suspendData;
        API.LMSGetValue();

        API_1484_11.Server.data["cmi.location"] =
          progress.extra_activities.raw_score;
        API_1484_11.Server.data["cmi.suspend_data"] =
          progress.extra_activities.suspendData; // Replace with actual keys
        API_1484_11.GetValue();
      }
      // Set other properties as needed
    })
    .catch((error) => {
      console.error("Error fetching additional data: ", error);
    });
}

// Hash change event handler
window.onhashchange = function () {
  try {
    clearTimeout(window.hashchangetimeout);
  } catch (e) {}

  // logDebug(
  //   "******************************************** onhashchange ***************************************** "
  // );

  if (window.manifest === undefined) {
    return;
  }
  const contentUrlScorm = localStorage.getItem("scormUrl");

  const urlhref = localStorage.getItem("urlhref");
  const url = new URL(urlhref);
  const id = url.hash.substring(1); // Get the ID from the hash
  const item = window.manifest.getItemById(id);
  const resource = window.manifest.getResourceById(id);

  if (resource !== null) {
    const protectedContentIndex = contentUrlScorm.indexOf("/protected/");
    const basePath = contentUrlScorm.substring(
      0,
      contentUrlScorm.indexOf(
        "/",
        protectedContentIndex + "/protected/".length
      ) + 1
    );
    document.getElementById("content-iframe-course").src =
      basePath + resource.href + item.parameters;

    document.getElementById("content-iframe-course").style.display = "block";

    fetchAdditionalData();
    // Change the hash part of the URL (without modifying the full URL)
    // window.location.hash = id; // Use only the hash to avoid the origin mismatch
  }
};
function clearServerData() {
  if (
    typeof API_1484_11 !== "undefined" &&
    API_1484_11.Server &&
    API_1484_11.Server.data
  ) {
    // Loop through each key in the Server.data object and set it to null
    for (let key in API_1484_11.Server.data) {
      if (API_1484_11.Server.data.hasOwnProperty(key)) {
        API_1484_11.Server.data[key] = null;
      }
    }
  } else {
    console.error("API_1484_11 or Server data is not defined.");
  }
}

function getScormVersionFromXml(xmlDoc) {
  const scormVersionElement = xmlDoc.querySelector(
    "manifest > metadata > schemaversion"
  );
  if (scormVersionElement) {
    const schemaLocation = scormVersionElement.textContent;
    if (schemaLocation.includes("scorm_1.2")) {
      window.scormversion = "scorm_1.2"; // Set the SCORM version globally
      return "scorm_1.2";
    } else if (schemaLocation.includes("2004 4th Edition")) {
      window.scormversion = "2004 4th Edition"; // Set the SCORM version globally
      return "2004 4th Edition";
    }
  }
  return "Unknown"; // Fallback if version is not found
}

var API_1484_11 = new (function () {
  this.Server = new (function () {
    this.lastError = "0";
    this.isInitialized = "false";
    this.data = {
      "cmi.score._children": "raw",
      "cmi.completion_status": "",
      "cmi.score.raw": "",
      "cmi.score.max": "",
      "cmi.lesson_location": "",
      "cmi.location": "",
      "cmi.suspend_data": "",
      "cmi.session_time": "",
      "cmi.credit": "credit" /* "credit" or "no-credit" */,
      "cmi.entry": "ab-initio" /* "resume" or "ab-initio" */,
      "cmi.mode": "normal" /* "browse", "normal" or "review" */,
      "cmi.exit": "" /* "time-out", "suspend" or "logout" */,
    };
  })();

  this.Initialize = function (parameter) {
    // logDebug(
    //   "************************ API_1484_11.Initialize ************************************************"
    // );
    if (parameter != "") {
      this.Server.lastError = "201";
      return "false";
    }
    if (this.Server.isInitialized == "false") {
      this.Server.isInitialized = "true";
      this.Server.lastError = "0";
      return "true";
    } else {
      this.Server.lastError = "101";
      return "false";
    }
  };

  this.Terminate = function (parameter) {
    // logDebug(
    //   "************************ API_1484_11.Terminate ************************************************"
    // );
    if (parameter != "") {
      this.Server.lastError = "201";
      return "false";
    }
    if (this.Server.isInitialized == "true") {
      this.Server.isInitialized = "false";
      this.Server.lastError = "0";

      if (
        this.Server.data["cmi.session_time"] &&
        this.Server.data["cmi.session_time"].length > 0
      ) {
        if (
          this.Server.data["cmi.total_time"] == null ||
          this.Server.data["cmi.total_time"] == ""
        ) {
          this.Server.data["cmi.total_time"] = "PT0S";
        }
        var totalTime = this.Utils.addTime(
          this.Server.data["cmi.total_time"],
          this.Server.data["cmi.session_time"]
        );
        this.Server.data["cmi.total_time"] = totalTime;
      }

      if (typeof VST != "undefined") {
        var score = this.Server.data["cmi.score.raw"];
        if (score == null || score == undefined || score === "") {
          score = 0;
        }
        var maxscore = this.Server.data["cmi.score.max"];
        if (maxscore == null || maxscore == undefined || maxscore === "") {
          maxscore = 0;
        }

        var data = [
          {
            score: score,
            maxscore: maxscore,
            location: "scorm_2004",
            metadata: JSON.stringify(this.Server.data),
          },
        ];

        VST.Book.reportScores(data);
      }

      //document.getElementById("scormframe").src = "done.html";
      document.getElementById("done").style.display = "block";
      document.getElementById("loading").style.display = "none";
      document.getElementById("error").style.display = "none";
      document.getElementById("content-iframe-course").style.display = "none";
      return "true";
    } else {
      this.Server.lastError = "301";

      return "false";
    }
  };

  this.GetValue = function (key) {
    if (this.Server.data[key]) {
      return this.Server.data[key];
    } else {
      return "";
    }
  };

  this.SetValue = function (key, value) {
    this.Server.data[key] = value;
    return this.Commit();
  };

  this.Commit = function () {
    const sectionId = localStorage.getItem("sections_id");
    const type = localStorage.getItem("type");

    // logDebug("2004-API_1484_11.Commit");
    if (type === "scorm") {
      var score = this.Server.data["cmi.location"];
      if (score == null || score == undefined || score === "") {
        score = 0;
      }

      var maxscore = this.Server.data["cmi.session_time"];
      if (maxscore == null || maxscore == undefined || maxscore === "") {
        maxscore = 0;
      }

      var suspendData = this.Server.data["cmi.suspend_data"];
      if (
        suspendData == null ||
        suspendData == undefined ||
        suspendData === ""
      ) {
        suspendData = 0;
      }

      var completionStatus = this.Server.data["cmi.completion_status"];
      if (
        completionStatus == null ||
        completionStatus == undefined ||
        completionStatus === ""
      ) {
        completionStatus = "in-progress";
      }

      if (completionStatus === "completed") {
        const type = localStorage.getItem("type");
        if (type === "scorm") {
          const circle = document.getElementById(
            `circle-progress-${sectionId}`
          );
          const statusIcon = document.getElementById(`image-${sectionId}`); // Get the img element with the specific item id
          const circleWrapper = document.getElementById(
            `circle-container-${sectionId}`
          );
          circle.style.transition = "none";
          if (statusIcon) {
            statusIcon.classList.remove("completed");
            statusIcon.classList.add("Progress");
            circleWrapper.classList.remove("circle-container");
            circleWrapper.classList.add("completed");
          }
          let sectionOffsetMap =
            JSON.parse(localStorage.getItem("sectionOffsetMap")) || {};
          sectionOffsetMap[sectionId] = 0;
          localStorage.setItem(
            "sectionOffsetMap",
            JSON.stringify(sectionOffsetMap)
          );
        }
      }

      var extraData = {
        raw_score: score,
        watched_percentage: maxscore,
        suspendData: suspendData, // replace with actual value as needed
        offset: completionStatus === "completed" ? 0 : 62.55,
      };
      // Create the activity data structure
      var activityData = {
        progress_percentage: completionStatus === "completed" ? 100 : 0, // replace with actual value if needed
        completion_state: completionStatus, // or change as appropriate
        time_spent: maxscore, // replace with actual time spent
        extra_data: extraData,
        score_value: maxscore,
      };

      var data = {
        location: "scorm_2004",
        content_type: "scorm",
        section_id: sectionId,
        activity_data: activityData,
      };

      if (data.activity_data.progress_percentage <= 100) {
        // POST request to the API
        fetch(`${window.location.origin}/api/v1/user_activities`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(data),
        })
          .then(async (response) => {
            if (!response.ok) {
              const text = await response.text();
              throw new Error(
                `Network response was not ok: ${response.status} ${text}`
              );
            }
            return response.json();
          })
          .then((responseData) => {
            // console.log(responseData);
            // localStorage.setItem("scoredata", responseData);
          })
          .catch((error) => {
            console.error(
              "There was a problem with the fetch operation: ",
              error
            );
          });
      }

      VST.Book.reportScores(data);

      VST.Book.getScores(["scorm_2004"], function (err, d) {
        // console.log(
        //   "OnReportScoresCheck : " +
        //     JSON.stringify(err) +
        //     " : " +
        //     JSON.stringify(d)
        // );
      });
      return true;
    }
  };

  this.GetLastError = function () {
    return this.Server.lastError;
  };

  this.GetErrorString = function (code) {
    switch (code) {
      case "0": {
        return "No error";
      }
      case "101": {
        return "General exception";
      }
      case "201": {
        return "Invalid argument error";
      }
      case "202": {
        return "Element cannot have children";
      }
      case "203": {
        return "Element not an array - Cannot have count";
      }
      case "301": {
        return "Not initialized";
      }
      case "401": {
        return "Not implemented error";
      }
      case "402": {
        return "Invalid set value, element is a keyword";
      }
      case "403": {
        return "Element is read only";
      }
      case "404": {
        return "Element is write only";
      }
      case "405": {
        return "Incorrect Data Type";
      }
      default: {
        return "";
      }
    }
  };

  this.GetDiagnostic = function (errorCode) {
    if (errorCode == "") {
      errorCode = this.ServerSco.lastError;
    }
    switch (errorCode) {
      case "0": {
        return "No error. No errors were encountered. Successful API call.";
      }
      case "101": {
        return "General exception. An unexpected error was encountered.";
      }
      case "201": {
        return "Invalid argument error. A call was made to a DataModel element that does not exist.";
      }
      case "202": {
        return "Element cannot have children. A call was made to an Element that does not support _children";
      }
      case "203": {
        return "Element is not an array. Cannot have count. A call was made to an Element that does not support _count.";
      }
      case "301": {
        return "Not initialized. The SCO has not yet been initialized. It needs to call LMSInitialize() first.";
      }
      case "401": {
        return "Not implemented error. A call was made to a DataModel element that is not supported.";
      }
      case "402": {
        return "Invalid set value, element is a keyword. Keyword values cannot be changed";
      }
      case "403": {
        return "Element is read only. A call was made to set the value of a read-only element.";
      }
      case "404": {
        return "Element is write only. A call was made to get the value of a write-only element.";
      }
      case "405": {
        return "Incorrect Data Type. The syntax of a call to change an element was incorrect.";
      }
      default: {
        return "";
      }
    }
  };

  this.Utils = new (function () {
    this.addTime = function (first, second) {
      return "P" + (this.getSeconds(first) + this.getSeconds(second)) + "S";
    };

    this.getSeconds = function (str) {
      var h = 0;
      var m = 0;
      var s = 0;
      var sTime = str.toUpperCase().split("P")[1].split("T")[1];

      if (sTime.indexOf("H") >= 0) {
        h = parseInt(sTime.split("H")[0]);
        h = isNaN(h) ? 0 : h;
        sTime = sTime.split("H")[1];
      }
      if (sTime.indexOf("M") >= 0) {
        m = parseInt(sTime.split("M")[0]);
        m = isNaN(m) ? 0 : m;
        sTime = sTime.split("M")[1];
      }
      if (sTime.indexOf("S") >= 0) {
        s = parseFloat(sTime.split("S")[0]);
        s = isNaN(s) ? 0 : s;
        sTime = sTime.split("S")[1];
      }
      return h * 60 * 60 + m * 60 + s;
    };
  })();
})();

var API = API_1484_11;

var API = new (function () {
  this.Server = new (function () {
    this.lastError = "0";
    this.isInitialized = "false";
    this.data = {
      "cmi.core.lesson_status": "", // Lesson status
      "cmi.core.score.raw": "", // Raw score
      "cmi.core.score.max": "", // Max score
      "cmi.core.lesson_location": "",
      "cmi.core.suspend_data": "",
      "cmi.core.session_time": "00:00:00", // Format: HH:MM:SS
      "cmi.core.credit": "credit", // credit or no-credit
      "cmi.core.entry": "ab-initio", // resume or ab-initio
      "cmi.core.mode": "normal", // normal, review, browse
      "cmi.core.exit": "", // time-out, suspend, logout
      "cmi.objectives.n.status": "", // Objective status
    };
  })();

  // Initialize the SCORM API
  this.LMSInitialize = function (parameter) {
    if (parameter != "") {
      this.Server.lastError = "201";
      return "false";
    }
    if (this.Server.isInitialized == "false") {
      this.Server.isInitialized = "true";
      this.Server.lastError = "0";
      return "true";
    } else {
      this.Server.lastError = "101";
      return "false";
    }
  };

  // Terminate the SCORM API
  this.LMSFinish = function (parameter) {
    if (parameter != "") {
      this.Server.lastError = "201";
      return "false";
    }
    if (this.Server.isInitialized == "true") {
      this.Server.isInitialized = "false";
      this.Server.lastError = "0";

      if (
        this.Server.data["cmi.core.session_time"] &&
        this.Server.data["cmi.core.session_time"].length > 0
      ) {
        if (
          this.Server.data["cmi.core.total_time"] == null ||
          this.Server.data["cmi.core.total_time"] == ""
        ) {
          this.Server.data["cmi.core.total_time"] = "0000:00:00.00";
        }
        var totalTime = this.Utils.addTime(
          this.Server.data["cmi.core.total_time"],
          this.Server.data["cmi.core.session_time"]
        );
        this.Server.data["cmi.core.total_time"] = totalTime;
      }

      if (typeof VST != "undefined") {
        var score = this.Server.data["cmi.core.score.raw"];
        if (score == null || score == undefined || score === "") {
          score = 0;
        }
        var maxscore = this.Server.data["cmi.core.score.max"];
        if (maxscore == null || maxscore == undefined || maxscore === "") {
          maxscore = 0;
        }
        var data = [
          {
            score: score,
            maxscore: maxscore,
            location: "scorm_1.2",
            metadata: JSON.stringify(this.Server.data),
          },
        ];
        // logDebug("ReportScores : " + JSON.stringify(data));

        VST.Book.reportScores(data);
      }

      // document.getElementById("content-iframe-course").src = "done.html";

      //   document.getElementById("done").style.display = "block";
      //   document.getElementById("loading").style.display = "none";
      //   document.getElementById("error").style.display = "none";
      //   document.getElementById("content-iframe-course").style.display = "none";

      return "true";
    } else {
      this.Server.lastError = "301";
      return "false";
    }
  };

  // Get a value from the SCORM API
  this.LMSGetValue = function (key) {
    if (this.Server.data[key]) {
      return this.Server.data[key];
    } else {
      return "";
    }
  };

  // Set a value in the SCORM API
  this.LMSSetValue = function (key, value) {
    this.Server.data[key] = value;
    return this.LMSCommit();
  };

  this.LMSCommit = function () {
    const sectionId = localStorage.getItem("sections_id");
    const type = localStorage.getItem("type");
    if (type === "scorm") {
      var score = this.Server.data["cmi.core.lesson_location"];
      if (score == null || score == undefined || score === "") {
        score = 0;
      }
      var maxscore = this.Server.data["cmi.core.score.max"];
      if (maxscore == null || maxscore == undefined || maxscore === "") {
        maxscore = 0;
      }
      var suspendData = this.Server.data["cmi.core.suspend_data"];
      if (
        suspendData == null ||
        suspendData == undefined ||
        suspendData === ""
      ) {
        suspendData = 0;
      }
      var completionStatus = this.Server.data["cmi.core.lesson_status"];
      if (
        completionStatus == null ||
        completionStatus == undefined ||
        completionStatus === ""
      ) {
        completionStatus = "in-progress";
      }

      if (completionStatus === "completed" || completionStatus === "passed") {
        const type = localStorage.getItem("type");
        if (type === "scorm") {
          const circle = document.getElementById(
            `circle-progress-${sectionId}`
          );
          const statusIcon = document.getElementById(`image-${sectionId}`); // Get the img element with the specific item id
          const circleWrapper = document.getElementById(
            `circle-container-${sectionId}`
          );
          circle.style.transition = "none";
          if (statusIcon) {
            statusIcon.classList.remove("completed");
            statusIcon.classList.add("Progress");
            circleWrapper.classList.remove("circle-container");
            circleWrapper.classList.add("completed");
          }
          let sectionOffsetMap =
            JSON.parse(localStorage.getItem("sectionOffsetMap")) || {};
          sectionOffsetMap[sectionId] = 0;
          localStorage.setItem(
            "sectionOffsetMap",
            JSON.stringify(sectionOffsetMap)
          );
        }
      }

      // Prepare the extra data
      var extraData = {
        raw_score: score,
        watched_percentage: maxscore,
        suspendData: suspendData, // replace with actual value as needed
        offset: completionStatus === "completed" ? 0 : 62.55,
      };

      // Create the activity data structure
      var activityData = {
        progress_percentage: completionStatus === "completed" ? 100 : 0, // replace with actual value if needed
        completion_state: completionStatus, // or change as appropriate
        time_spent: maxscore, // replace with actual time spent
        extra_data: extraData,
        score_value: maxscore,
      };

      // Create the payload
      var data = {
        score: score,
        maxscore: maxscore,
        location: "scorm_1.2",
        content_type: "scorm",
        section_id: sectionId,
        activity_data: activityData,
      };
      if (data.activity_data.progress_percentage <= 100) {
        // POST request to the API
        fetch(`${window.location.origin}/api/v1/user_activities`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error(
                "Network response was not ok " + response.statusText
              );
            }
            return response.json();
          })
          .then((data) => {
            logDebug("Successfully posted data: " + JSON.stringify(data));
          })
          .catch((error) => {
            console.error(
              "There was a problem with the fetch operation: ",
              error
            );
          });
      }

      VST.Book.getScores(["scorm_1.2"], function (err, d) {
        // logDebug(
        //   "OnReportScoresCheck : " +
        //     JSON.stringify(err) +
        //     " : " +
        //     JSON.stringify(d)
        // );
      });
      return true;
    }
  };

  this.LMSGetLastError = function () {
    return this.Server.lastError;
  };
  this.LMSGetErrorString = function (code) {
    switch (code) {
      case "0": {
        return "No error";
        break;
      }
      case "101": {
        return "General exception";
        break;
      }
      case "201": {
        return "Invalid argument error";
        break;
      }
      case "202": {
        return "Element cannot have children";
        break;
      }
      case "203": {
        return "Element not an array - Cannot have count";
        break;
      }
      case "301": {
        return "Not initialized";
        break;
      }
      case "401": {
        return "Not implemented error";
        break;
      }
      case "402": {
        return "Invalid set value, element is a keyword";
        break;
      }
      case "403": {
        return "Element is read only";
        break;
      }
      case "404": {
        return "Element is write only";
        break;
      }
      case "405": {
        return "Incorrect Data Type";
        break;
      }
      default: {
        return "";
        break;
      }
    }
    // just to be safe...
  };
  this.LMSGetDiagnostic = function (errorCode) {
    if (errorCode == "") {
      errorCode = this.ServerSco.lastError;
    }
    switch (errorCode) {
      case "0": {
        return "No error. No errors were encountered. Successful API call.";
        break;
      }
      case "101": {
        return "General exception. An unexpected error was encountered.";
        break;
      }
      case "201": {
        return "Invalid argument error. A call was made to a DataModel element that does not exist.";
        break;
      }
      case "202": {
        return "Element cannot have children. A call was made to an Element that does not support _children";
        break;
      }
      case "203": {
        return "Element is not an array.  Cannot have count. A call was made to an Element that does not support _count.";
        break;
      }
      case "301": {
        return "Not initialized. The SCO has not yet been initialized.  It needs to call LMSInitialize() first.";
        break;
      }
      case "401": {
        return "Not implemented error.  A call was made to a DataModel element that is not supported.";
        break;
      }
      case "402": {
        return "Invalid set value, element is a keyword.  Keyword values cannot be changed";
        break;
      }
      case "403": {
        return "Element is read only.  A call was made to set the value of a read-only element.";
        break;
      }
      case "404": {
        return "Element is write only.  A call was made to get the value of a write-only element.";
        break;
      }
      case "405": {
        return "Incorrect Data Type.  The syntax of a call to change an element was incorrect.";
        break;
      }
      default: {
        return "";
        break;
      }
    }
  };

  this.Utils = new (function () {
    this.addTime = function (first, second) {
      var sFirst = first.split(":");
      var sSecond = second.split(":");
      var cFirst = sFirst[2].split(".");
      var cSecond = sSecond[2].split(".");
      var change = 0;

      FirstCents = 0; //Cents
      if (cFirst.length > 1) {
        FirstCents = parseInt(cFirst[1], 10);
      }
      SecondCents = 0;
      if (cSecond.length > 1) {
        SecondCents = parseInt(cSecond[1], 10);
      }
      var cents = FirstCents + SecondCents;
      change = Math.floor(cents / 100);
      cents = cents - change * 100;
      if (Math.floor(cents) < 10) {
        cents = "0" + cents.toString();
      }

      var secs = parseInt(cFirst[0], 10) + parseInt(cSecond[0], 10) + change; //Seconds
      change = Math.floor(secs / 60);
      secs = secs - change * 60;
      if (Math.floor(secs) < 10) {
        secs = "0" + secs.toString();
      }

      mins = parseInt(sFirst[1], 10) + parseInt(sSecond[1], 10) + change; //Minutes
      change = Math.floor(mins / 60);
      mins = mins - change * 60;
      if (mins < 10) {
        mins = "0" + mins.toString();
      }

      hours = parseInt(sFirst[0], 10) + parseInt(sSecond[0], 10) + change; //Hours
      if (hours < 10) {
        hours = "0" + hours.toString();
      }

      if (cents != "0") {
        return hours + ":" + mins + ":" + secs + "." + cents;
      } else {
        return hours + ":" + mins + ":" + secs;
      }
    };
  })();
})();

var API = API;
