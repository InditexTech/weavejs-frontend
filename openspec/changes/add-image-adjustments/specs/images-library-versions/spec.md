# Spec Delta

## Purpose

Keeps the images library uncluttered when photos have adjusted versions, while still offering the version that is in use.

## ADDED Requirements

### Requirement: Originals and versions in use
The images library SHALL list each original image once. It SHALL also list an adjusted version only while it is used on the current page, marked **In use**. Other versions SHALL be hidden.

#### Scenario: After a second Apply
- **WHEN** an image is adjusted twice
- **THEN** the library shows the original and the second version, not the first

#### Scenario: After Reset
- **WHEN** the image is reset
- **THEN** the library shows only the original

#### Scenario: Adding from the library
- **WHEN** the user drags the original or a version in use onto the canvas
- **THEN** the picture shown in that library entry is added

### Requirement: Counts and selection follow visible entries
The library's image count and "select all" SHALL consider only listed entries, and scrolling SHALL still reach every listed entry.

#### Scenario: Many hidden versions
- **WHEN** a whole page of results consists of hidden versions
- **THEN** further images still load

### Requirement: Originals in use are protected
An original SHALL NOT be deletable while the current page uses it or one of its versions.

#### Scenario: Original of an adjusted image
- **WHEN** an element on the page shows an adjusted version
- **THEN** deleting the original is disabled with an explanation
