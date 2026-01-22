const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(session({
    secret: 'forum-key',
    resave: false,
    saveUninitialized: true
}));

const DATA_FILE = './posts.json';

const loadPosts = () => {
    if (!fs.existsSync(DATA_FILE)) return [];
    return JSON.parse(fs.readFileSync(DATA_FILE));
};

const savePosts = (posts) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2));
};

app.get('/', (req, res) => {
    const posts = loadPosts();
    const theme = req.cookies.theme || 'light'; 
    res.render('index', { 
        user: req.session.user, 
        posts, 
        theme 
    });
});

app.post('/login', (req, res) => {
    req.session.user = req.body.username;
    res.redirect('/');
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

app.get('/set-theme/:mode', (req, res) => {
    const mode = req.params.mode;
    res.cookie('theme', mode, { maxAge: 900000, httpOnly: true });
    res.redirect('/');
});

app.post('/add-post', (req, res) => {
    if (!req.session.user) return res.redirect('/');
    
    const posts = loadPosts();
    posts.unshift({
        id: Date.now().toString(),
        author: req.session.user,
        content: req.body.content,
        likes: []
    });
    savePosts(posts);
    res.redirect('/');
});

app.get('/like/:id', (req, res) => {
    if (!req.session.user) return res.redirect('/');
    
    let posts = loadPosts();
    const user = req.session.user;
    const post = posts.find(p => p.id === req.params.id);

    if (post) {
        const index = post.likes.indexOf(user);
        if (index === -1) {
            post.likes.push(user); 
        } else {
            post.likes.splice(index, 1); 
        }
        savePosts(posts);
    }
    res.redirect('/');
});

app.listen(3000, () => console.log('Serwer działa na http://localhost:3000'));