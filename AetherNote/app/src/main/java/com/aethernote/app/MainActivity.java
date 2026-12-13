package com.aethernote.app;

import android.app.Activity;
import android.os.Bundle;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.widget.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.ArrayList;

public class MainActivity extends Activity {
    private final ArrayList<Note> notes = new ArrayList<>();
    private SharedPreferences store;
    private LinearLayout list;
    private EditText titleInput, bodyInput, searchInput;
    private int editing = -1;
    private final int bg = Color.rgb(11,16,32), panel = Color.rgb(23,31,53);
    private final int accent = Color.rgb(126,119,255), ink = Color.rgb(235,239,255), muted = Color.rgb(151,163,190);

    static class Note {
        String title, body;
        Note(String t, String b) { title=t; body=b; }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        store = getSharedPreferences("aether_notes", MODE_PRIVATE);
        load();
        render();
    }

    private GradientDrawable shape(int color, int radius) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color); d.setCornerRadius(radius); return d;
    }
    private TextView text(String value, int size, int color, boolean bold) {
        TextView v = new TextView(this); v.setText(value); v.setTextSize(size); v.setTextColor(color);
        if (bold) v.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        return v;
    }
    private LinearLayout column() {
        LinearLayout l = new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); return l;
    }
    private LinearLayout.LayoutParams lp(int w, int h) {
        return new LinearLayout.LayoutParams(w, h);
    }
    private void pad(View v, int all) { v.setPadding(all, all, all, all); }
    private EditText field(String hint, int minLines) {
        EditText e = new EditText(this); e.setHint(hint); e.setTextColor(ink); e.setHintTextColor(muted);
        e.setTextSize(15); e.setMinLines(minLines); e.setPadding(16,12,16,12);
        e.setBackground(shape(panel, 18)); e.setGravity(Gravity.TOP);
        return e;
    }
    private Button button(String label) {
        Button b = new Button(this); b.setText(label); b.setTextColor(Color.WHITE);
        b.setAllCaps(false); b.setTextSize(14); b.setBackground(shape(accent, 18)); return b;
    }

    private void render() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout page = column(); page.setPadding(20,24,20,28); page.setBackgroundColor(bg);
        scroll.addView(page);
        TextView brand = text("AETHERNOTE  ·  YOUR SECOND BRAIN", 11, accent, true);
        page.addView(brand);
        TextView heading = text("Мысли обретают форму.", 27, ink, true);
        LinearLayout.LayoutParams hp = lp(-1,-2); hp.topMargin=12; page.addView(heading,hp);
        TextView subtitle = text("Личные заметки. Локально и приватно.", 14, muted, false);
        LinearLayout.LayoutParams sp=lp(-1,-2); sp.topMargin=5; page.addView(subtitle,sp);

        titleInput = field("Название заметки",1);
        LinearLayout.LayoutParams fp=lp(-1,-2); fp.topMargin=22; page.addView(titleInput,fp);
        bodyInput = field("Запиши идею, план или важную мысль…",5);
        fp=lp(-1,-2); fp.topMargin=10; page.addView(bodyInput,fp);

        LinearLayout actions = new LinearLayout(this); actions.setOrientation(LinearLayout.HORIZONTAL);
        Button save=button("Сохранить"); actions.addView(save,new LinearLayout.LayoutParams(0,52,1));
        Button fresh=button("Новая"); LinearLayout.LayoutParams freshP=new LinearLayout.LayoutParams(0,52,1); freshP.leftMargin=10; actions.addView(fresh,freshP);
        fp=lp(-1,-2); fp.topMargin=12; page.addView(actions,fp);
        save.setOnClickListener(v -> saveCurrent());
        fresh.setOnClickListener(v -> clearEditor());

        TextView section=text("ТВОИ ЗАМЕТКИ",12,muted,true);
        fp=lp(-1,-2); fp.topMargin=28; page.addView(section,fp);
        searchInput=field("Поиск по заметкам…",1);
        fp=lp(-1,-2); fp.topMargin=10; page.addView(searchInput,fp);
        list=column(); fp=lp(-1,-2); fp.topMargin=10; page.addView(list,fp);
        searchInput.addTextChangedListener(new android.text.TextWatcher() {
            public void beforeTextChanged(CharSequence s,int st,int c,int a) {}
            public void onTextChanged(CharSequence s,int st,int before,int count) { drawNotes(s.toString()); }
            public void afterTextChanged(android.text.Editable e) {}
        });
        drawNotes("");
        setContentView(scroll);
    }

    private void drawNotes(String query) {
        if (list==null) return;
        list.removeAllViews();
        int shown=0;
        for (int i=notes.size()-1;i>=0;i--) {
            final int index=i; Note n=notes.get(i);
            String hay=(n.title+" "+n.body).toLowerCase();
            if (!hay.contains(query.toLowerCase())) continue;
            LinearLayout card=column(); card.setPadding(16,14,16,12); card.setBackground(shape(panel,18));
            LinearLayout.LayoutParams cp=lp(-1,-2); cp.bottomMargin=9; list.addView(card,cp);
            TextView t=text(n.title.isEmpty()?"Без названия":n.title,16,ink,true); card.addView(t);
            TextView body=text(n.body,13,muted,false); body.setMaxLines(3);
            LinearLayout.LayoutParams bp=lp(-1,-2); bp.topMargin=5; card.addView(body,bp);
            LinearLayout row=new LinearLayout(this); row.setGravity(Gravity.RIGHT|Gravity.CENTER_VERTICAL);
            TextView edit=text("ОТКРЫТЬ",11,accent,true); row.addView(edit);
            TextView del=text("   УДАЛИТЬ",11,Color.rgb(255,130,145),true); row.addView(del);
            LinearLayout.LayoutParams rp=lp(-1,-2); rp.topMargin=9; card.addView(row,rp);
            edit.setOnClickListener(v -> { editing=index; titleInput.setText(n.title); bodyInput.setText(n.body); titleInput.requestFocus(); });
            del.setOnClickListener(v -> { notes.remove(index); persist(); drawNotes(searchInput.getText().toString()); if(editing==index) clearEditor(); });
            shown++;
        }
        if(shown==0) {
            TextView empty=text(notes.isEmpty()?"Пока пусто. Создай первую заметку выше.":"Ничего не найдено.",13,muted,false);
            empty.setPadding(4,18,4,18); list.addView(empty);
        }
    }

    private void saveCurrent() {
        String t=titleInput.getText().toString().trim(), b=bodyInput.getText().toString().trim();
        if(t.isEmpty() && b.isEmpty()) { Toast.makeText(this,"Добавь текст заметки",Toast.LENGTH_SHORT).show(); return; }
        if(editing>=0 && editing<notes.size()) notes.set(editing,new Note(t,b));
        else notes.add(new Note(t,b));
        persist(); clearEditor(); drawNotes(searchInput.getText().toString());
        Toast.makeText(this,"Заметка сохранена на устройстве",Toast.LENGTH_SHORT).show();
    }
    private void clearEditor() { editing=-1; titleInput.setText(""); bodyInput.setText(""); }
    private void persist() {
        JSONArray a=new JSONArray();
        try { for(Note n:notes) { JSONObject o=new JSONObject(); o.put("title",n.title); o.put("body",n.body); a.put(o); } }
        catch(Exception ignored) {}
        store.edit().putString("notes",a.toString()).apply();
    }
    private void load() {
        try {
            JSONArray a=new JSONArray(store.getString("notes","[]"));
            for(int i=0;i<a.length();i++) { JSONObject o=a.getJSONObject(i); notes.add(new Note(o.optString("title"),o.optString("body"))); }
        } catch(Exception ignored) {}
    }
}
