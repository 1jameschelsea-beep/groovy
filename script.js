
/* ------------ FIREBASE IMPORTS --------------*/
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";

import {
    getFirestore,
    collection,
    getDocs,
    query,
    where,
    addDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDRQdkijmnm3N3HvMyWAUxGtkGpKUrF9ow",
    authDomain: "groovy-548fe.firebaseapp.com",
    projectId: "groovy-548fe",
    storageBucket: "groovy-548fe.firebasestorage.app",
    messagingSenderId: "551692391862",
    appId: "1:551692391862:web:c230de5dd74acced0a9d17"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const comments = collection(db, "comments");
let unsubscribeComments;
let currentSongDate = getTodayDate();

function getTodayDate() {
    const now = new Date();

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(now);

    const values = {};

    parts.forEach(part => {
        values[part.type] = part.value;
    });
    
    

    return `${values.year}-${values.month}-${values.day}`;
}

/* ------------ LOADING SONG DATA --------------*/

async function loadSongByDate(date) {

    currentSongDate = date;
    loadComments();

    const songQuery = query(
        collection(db, "groovy"),
        where("date", "==", date)
    );

    const snapshot = await getDocs(songQuery);

/* ------------ IF YOU GO TOO FAR BACK --------------*/

    if (snapshot.empty) {

    document.getElementById("song-date").textContent = date;
    document.getElementById("feature").textContent = "";
    document.getElementById("artist-name").textContent = "Refresh the page to get back on track! (Haha, get it? Because it's a music player...)";
    document.getElementById("song-title").textContent = "Oops! You went a bit too far.";
    document.getElementById("song-duration").textContent = "0:00";
    document.getElementById("song-lyrics").textContent = "";
    document.getElementById("album-title").textContent = "";
    document.getElementById("lyrics").textContent = "";
    document.getElementById("album-image").innerHTML = "";
    document.getElementById("background-image").style.backgroundImage = "none";
    document.getElementById("discussion-board").style.display = "none";


    console.log("Oops! You went a bit too far.");

    return;
    }

    const song = snapshot.docs[0].data();

    document.getElementById("song-date").textContent = song.date;
    document.getElementById("artist-name").textContent = song.artist;
    document.getElementById("song-title").textContent = song.title;
    document.getElementById("song-duration").textContent = song.duration;
    document.getElementById("song-lyrics").textContent = song.lyrics;
    document.getElementById("album-title").textContent = song.album;
    

    document.getElementById("album-image").innerHTML =
        `<img src="${song.image}" alt="Album artwork">`;

    document.getElementById("background-image").style.backgroundImage =
        `url("${song.image}")`;

    console.log("Song loaded:", song.title);
}

async function loadDailySong() {
    loadSongByDate(getTodayDate());
}

loadDailySong();

/* ----- SO THAT IT PLAYS A DIFFERENT SONG WHEN YOU CLICK BACK --------------*/

document.getElementById("previous-song").addEventListener("click", () => {

    const previousDay = new Date(`${currentSongDate}T00:00:00Z`);

    previousDay.setUTCDate(previousDay.getUTCDate() - 1);

    const previousDate = previousDay.toISOString().slice(0, 10);

    loadSongByDate(previousDate);
});



/* ----- DISCUSSION BOARD --------------*/

function loadComments() {

    if (unsubscribeComments) {
        unsubscribeComments();
    }

    unsubscribeComments = onSnapshot(comments, (snapshot) => {

        let chat = document.getElementById("chat");

        chat.replaceChildren();
        let hasComments = false;

        snapshot.forEach((doc) => {



            let childData = doc.data();

            if (childData.date === currentSongDate) {

                hasComments = true;

                let li = document.createElement("li");

                let strong = document.createElement("strong");
                strong.textContent = childData.name;

                let p = document.createElement("p");
                p.textContent = childData.comment;

                li.appendChild(strong);
                li.appendChild(p);

                chat.appendChild(li);
            }

        });

        if (hasComments === false) {
            chat.innerHTML = "<p>looks like no ones said anything yet. welp :/</p>";
            }

    });

}

/* ------------ ADDING COMMENTS --------------*/

const add = document.getElementById("add");

console.log({
    name: name.value,
    comment: comment.value,
    date: currentSongDate,
    dateType: typeof currentSongDate
});

add.addEventListener("click", function() {


    const name = document.getElementById("name");
    const comment = document.getElementById("comment");

    if (name.value.trim() === "" || comment.value.trim() === "") {
        return;
    }

    addDoc(comments, {
        name: name.value,
        comment: comment.value,
        date: currentSongDate
    });

    name.value = "";
    comment.value = "";

});