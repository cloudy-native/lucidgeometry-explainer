mk () 
{ 
    sed "s/__TITLE__/$2/;s/__NAME__/$1/" demos/_tpl.html > demos/$1.html
}
