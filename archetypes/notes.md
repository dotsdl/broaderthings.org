---
title: "{{ .File.ContentBaseName | replaceRE `^\d{4}-\d{2}-\d{2}-` `` | replaceRE `-` ` ` }}"
slug: "{{ .File.ContentBaseName | replaceRE `^\d{4}-\d{2}-\d{2}-` `` }}"
date: {{ .Date }}
draft: true
tags: []
summary: ""
math: false
canonical: ""
syndication: []
---

